import { oldRowsRewriter, rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { describe, expect, it } from "vitest";
import { blobSchema } from "../../../../src/facts/kinds/brands.ts";
import { jsonFilesAt } from "../../../../src/facts/json/jsonFiles.ts";
import { readingAll, StoreUnreadable } from "../../../../src/facts/json/jsonRead.ts";
import { rewriteJson } from "../../../../src/facts/json/jsonRewrite.ts";
import { lineOf, logOf, placedSchema } from "../../../../src/facts/json/logs.ts";
import { migrationNameSchema } from "../../../../src/facts/layout/config.ts";
import { FACTS, factIdSchema } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { rawRowOf } from "../../../helpers/kindRows.ts";
import { JSON_ROOT } from "../../../helpers/json/jsonStores.ts";
import { memoryFileOps } from "../../../helpers/json/memoryFileOps.ts";

/**
 * The JSON store's old rows rewritten through its journal (slice-012c, R8; round 7, 23): every row
 * read back as this dalbo's, a rerun the same, and a run stopped after any of its file operations
 * finished by the next, to the same files.
 */

const FILES = jsonFilesAt(JSON_ROOT);
const VK7 = agentSchema.parse("cl-vk7");
const ALBO1 = agentSchema.parse("cl-albo1");
const BY = {
  runner: agentSchema.parse("cl-ops1"),
  migration: migrationNameSchema.parse("20261220162356_facts"),
  labelsBlob: blobSchema.parse("edd4f3a3233fe20730f729e954b3c0f47a926edc"),
};

const idOf = (letter: string) => factIdSchema.parse(letter.repeat(22));
const at = (day: number, minute: number) =>
  `2026-12-${String(day)}T10:${String(minute).padStart(2, "0")}:00.000Z`;
const written = (number: number, replaces: string | null, minute: number) =>
  rawRowOf("slikWritten", { slikNumber: number, replacesSlikId: replaces, atTime: at(13, minute) });

/**
 * A message, its replacement, seen the next day, answered; a slice naming none of them; work done
 * said in one, in its slice's log, its label in a day's log holding a row naming none.
 */
const OLD = [
  { type: "slikWritten", id: idOf("A"), author: VK7, fields: written(1, null, 1) },
  { type: "slikWritten", id: idOf("B"), author: VK7, fields: written(2, idOf("A"), 2) },
  {
    type: "slikSeen",
    id: idOf("C"),
    author: ALBO1,
    fields: rawRowOf("slikSeen", { slikId: idOf("B"), atTime: at(14, 3) }),
  },
  {
    type: "slikAnswers",
    id: idOf("D"),
    author: ALBO1,
    fields: { atTime: at(13, 4), slikId: idOf("A"), answersSlikId: idOf("B") },
  },
  { type: "sliceAdded", id: idOf("E"), author: VK7, fields: rawRowOf("sliceAdded") },
  {
    type: "workDone",
    id: idOf("F"),
    author: VK7,
    fields: rawRowOf("workDone", { saidInSlikId: idOf("B"), atTime: at(15, 5) }),
  },
  {
    type: "repoNamed",
    id: idOf("G"),
    author: VK7,
    fields: rawRowOf("repoNamed", { atTime: at(15, 6) }),
  },
];

/** The files of a store holding `rows`, each in its log, in order. */
const storeOf = (rows: readonly (typeof OLD)[number][]) => {
  const files = new Map<ReturnType<typeof FILES.at>, string>();
  for (const { type, id, author, fields } of rows) {
    const path = FILES.at(logOf(placedSchema.parse({ ...fields, type })));
    files.set(path, `${files.get(path) ?? ""}${lineOf({ ...fields, type, id, author })}`);
  }
  return files;
};

/** The files after a whole run, and the operations it made. */
const wholeRun = async () => {
  const memory = memoryFileOps(storeOf(OLD));
  await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
  return { files: new Map(memory.files), done: [...memory.done] };
};

describe("the JSON store's old rows rewritten (slice-012c, R8)", () => {
  it("leaves every row this dalbo's, the old ones gone and the rewrite's written", async () => {
    const memory = memoryFileOps(storeOf(OLD));
    const rewrite = await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
    const expected = await rewriteOld(OLD, BY);
    expect(rewrite.ids).toEqual(expected.ids);
    const read = await readingAll(memory.ops, FILES, FACTS, null)();
    const ids = read.rows.map(({ stored }) => stored.id).toSorted((x, y) => (x < y ? -1 : 1));
    const kept = [idOf("E"), idOf("G"), ...expected.written.map(({ id }) => id)];
    expect(ids).toEqual(kept.toSorted((x, y) => (x < y ? -1 : 1)));
    expect(memory.files.has(FILES.journal)).toBe(false);
  });

  it("does nothing to a store with no old row: a rerun reads, and writes nothing", async () => {
    const { files } = await wholeRun();
    const memory = memoryFileOps(new Map(files));
    const again = await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
    expect(again.gone).toEqual([]);
    expect(memory.files).toEqual(files);
    expect(memory.done.filter((op) => !/^(?:read|list) /u.test(op))).toEqual([]);
  });
});

describe("the JSON store's rewrite, where its rows go (slice-012c, R8)", () => {
  it("makes a day's log for a label when the day has none", async () => {
    const memory = memoryFileOps(storeOf(OLD.filter(({ type }) => type !== "repoNamed")));
    const day = FILES.at(logOf(placedSchema.parse({ type: "rowLabelled", atTime: at(15, 5) })));
    expect(memory.files.has(day)).toBe(false);
    await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
    expect(memory.files.get(day)).toMatch(/"label":"migrated"/u);
  });

  it("writes a row the store holds already once, as when a copy brought it", async () => {
    const [first] = (await rewriteOld(OLD, BY)).written;
    if (first === undefined) throw new Error("a row written");
    const { fact, id, author } = first;
    const files = storeOf(OLD);
    const path = FILES.at(logOf(placedSchema.parse(fact)));
    files.set(path, `${files.get(path) ?? ""}${lineOf({ ...fact, id, author })}`);
    const memory = memoryFileOps(files);
    await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
    const read = await readingAll(memory.ops, FILES, FACTS, null)();
    expect(read.rows.filter(({ stored }) => stored.id === id)).toHaveLength(1);
  });

  it("finishes a run stopped after any of its operations, the next run leaving the same files", async () => {
    const whole = await wholeRun();
    for (let count = 0; count < whole.done.length; count += 1) {
      const stopped = memoryFileOps(storeOf(OLD));
      stopped.stopAfter(count);
      await rewriteJson(stopped.ops, FILES, oldRowsRewriter(BY)).catch(() => null);
      const next = memoryFileOps(stopped.files);
      await rewriteJson(next.ops, FILES, oldRowsRewriter(BY));
      expect(next.files, `stopped after ${String(count)}`).toEqual(whole.files);
    }
  });
});

/** The rewrite refused, `StoreUnreadable`, at `line`, for `why`. */
const unreadable = async (done: Promise<unknown>, line: number, why: RegExp): Promise<void> => {
  const error = await done.then(
    () => null,
    (thrown: unknown) => thrown,
  );
  expect(error).toBeInstanceOf(StoreUnreadable);
  if (!(error instanceof StoreUnreadable)) return;
  expect(error.line).toBe(line);
  expect(error.why).toMatch(why);
};

/** The store with `row` after its slice's log's lines, refused at its line, nothing changed. */
const refused = async (row: object, why: RegExp) => {
  const files = storeOf(OLD);
  const path = FILES.at(logOf(placedSchema.parse({ ...OLD[4]?.fields, type: "sliceAdded" })));
  const line = (files.get(path) ?? "").split("\n").length;
  files.set(path, `${files.get(path) ?? ""}${lineOf(row)}`);
  const before = new Map(files);
  const memory = memoryFileOps(files);
  await unreadable(rewriteJson(memory.ops, FILES, oldRowsRewriter(BY)), line, why);
  expect(memory.files).toEqual(before);
};

describe("the JSON store's rewrite refuses a row it can't read, changing nothing (R8)", () => {
  it("refuses a row of no kind any dalbo had, naming its log and line", async () => {
    const odd = { type: "slikAsked", id: idOf("F"), author: VK7, ...rawRowOf("sliceAdded") };
    await refused(odd, /^slikAsked isn't a kind this dalbo knows$/u);
  });

  it("refuses an old row not as its older kind had it, and a line that's no row", async () => {
    const answers = { type: "slikAnswers", id: idOf("F"), author: VK7, ...rawRowOf("sliceAdded") };
    await refused(answers, /^not a valid slikAnswers as an older dalbo wrote it/u);
    await refused({ type: "sliceAdded" }, /^not a stored fact/u);
  });

  it("refuses a log holding a line that isn't JSON", async () => {
    const files = storeOf(OLD);
    const path = FILES.at(logOf(placedSchema.parse({ ...OLD[4]?.fields, type: "sliceAdded" })));
    const line = (files.get(path) ?? "").split("\n").length;
    files.set(path, `${files.get(path) ?? ""}{not JSON\n`);
    const memory = memoryFileOps(files);
    await unreadable(rewriteJson(memory.ops, FILES, oldRowsRewriter(BY)), line, /^not JSON/u);
  });
});
