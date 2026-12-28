import { oldRowsRewriter, rewriteOld } from "../../../../src/facts/migrating/rewrite.ts";
import { describe, expect, it } from "vitest";
import {
  blobSchema,
  type FactId,
  FACTS,
  factIdSchema,
  fileTextSchema,
  agentSchema,
  type OldRow,
} from "dalbo-facts";
import {
  jsonFilesAt,
  readingAll,
  StoreUnreadable,
  rewriteJson,
  lineOf,
  logOf,
  placedSchema,
} from "dalbo-store-json";
import { migrationNameSchema } from "../../../../src/facts/layout/config.ts";
import { rawRowOf } from "dalbo-facts/shared-test";
import { JSON_ROOT, memoryFileOps } from "dalbo-store-json/shared-test";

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

const idOf = (letter: "A" | "B" | "C" | "D" | "E" | "F" | "G") =>
  factIdSchema.parse(letter.repeat(22));
const at = (day: 13 | 14 | 15, minute: 1 | 2 | 3 | 4 | 5 | 6) =>
  `2026-12-${String(day)}T10:0${String(minute)}:00.000Z`;
const written = (number: 1 | 2, replaces: FactId | null, minute: 1 | 2) =>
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

/** The JSON store's files, by their path. */
type Files = ReturnType<typeof memoryFileOps>["files"];

/** `files` with `text` after what the file at `path` has. */
const withMore = (
  files: Files,
  path: ReturnType<typeof FILES.at>,
  text: ReturnType<Files["get"]>,
): Files => new Map([...files, [path, `${files.get(path) ?? ""}${text ?? ""}`]]);

/** The files of a store holding `rows`, each in its log, in order. */
const storeOf = (rows: readonly OldRow[]) =>
  rows.reduce<Files>((files, { type, id, author, fields }) => {
    const path = FILES.at(logOf(placedSchema.parse({ ...fields, type })));
    return withMore(files, path, lineOf({ ...fields, type, id, author }));
  }, new Map());

/** The files after a whole run, and the operations it made. */
const wholeRun = async () => {
  const memory = memoryFileOps(new Map(storeOf(OLD)));
  await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
  return { files: new Map(memory.files), done: [...memory.done] };
};

describe("the JSON store's old rows rewritten (slice-012c, R8)", () => {
  it("leaves every row this dalbo's, the old ones gone and the rewrite's written", async () => {
    // Arrange
    const memory = memoryFileOps(new Map(storeOf(OLD)));

    // Act
    const rewrite = await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));

    // Assert
    const expected = await rewriteOld(OLD, BY);
    expect(rewrite.ids).toEqual(expected.ids);
    const read = await readingAll(memory.ops, FILES, FACTS, null)();
    const ids = read.rows.map(({ stored }) => stored.id).toSorted();
    const kept = [idOf("E"), idOf("G"), ...expected.written.map(({ id }) => id)];
    expect(ids).toEqual(kept.toSorted());
    expect(memory.files.has(FILES.journal)).toBe(false);
  });

  it("does nothing to a store with no old row: a rerun reads, and writes nothing", async () => {
    // Arrange
    const { files } = await wholeRun();
    const memory = memoryFileOps(new Map(files));

    // Act
    const again = await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));

    // Assert
    expect(again.gone).toEqual([]);
    expect(memory.files).toEqual(files);
    expect(memory.done.filter((op) => !/^(?:read|list) /u.test(op))).toEqual([]);
  });
});

/** The first row the rewrite writes. */
const firstWritten = async () => {
  const [first] = (await rewriteOld(OLD, BY)).written;
  if (first === undefined) throw new Error("a row written");
  return first;
};

describe("the JSON store's rewrite, where its rows go (slice-012c, R8)", () => {
  it("makes a day's log for a label when the day has none", async () => {
    // Arrange
    const rows = OLD.filter(({ type }) => type !== "repoNamed");
    const memory = memoryFileOps(new Map(storeOf(rows)));
    const label = placedSchema.parse({ type: "rowLabelled", atTime: at(15, 5) });
    const day = FILES.at(logOf(label));
    expect(memory.files.has(day)).toBe(false);

    // Act
    await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));

    // Assert
    expect(memory.files.get(day)).toMatch(/"label":"migrated"/u);
  });

  it("writes a row the store holds already once, as when a copy brought it", async () => {
    // Arrange
    const { fact, id, author } = await firstWritten();
    const path = FILES.at(logOf(placedSchema.parse(fact)));
    const line = lineOf({ ...fact, id, author });
    const files = withMore(storeOf(OLD), path, line);
    const memory = memoryFileOps(new Map(files));

    // Act
    await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));

    // Assert
    const read = await readingAll(memory.ops, FILES, FACTS, null)();
    expect(read.rows.filter(({ stored }) => stored.id === id)).toHaveLength(1);
  });

  it("finishes a run stopped after any of its operations, the next run leaving the same files", async () => {
    // Arrange
    const whole = await wholeRun();

    // Act, Assert
    for (const count of whole.done.keys()) {
      const stopped = memoryFileOps(new Map(storeOf(OLD)));
      stopped.stopAfter(count);
      await rewriteJson(stopped.ops, FILES, oldRowsRewriter(BY)).catch(() => null);
      const next = memoryFileOps(new Map(stopped.files));
      await rewriteJson(next.ops, FILES, oldRowsRewriter(BY));
      expect(next.files, `stopped after ${String(count)}`).toEqual(whole.files);
    }
  });
});

/** The slice's log. */
const LOG = FILES.at(logOf(placedSchema.parse({ ...rawRowOf("sliceAdded"), type: "sliceAdded" })));

/**
 * How the rewrite refused a store with `text` after its slice's log's lines: why, whether at that line, and whether
 * the files are as they were; null where it wasn't refused.
 */
const refusedWith = async (text: ReturnType<typeof lineOf>) => {
  const old = storeOf(OLD);
  const line = old.get(LOG)?.split("\n").length;
  const files = withMore(old, LOG, text);
  const memory = memoryFileOps(new Map(files));
  try {
    await rewriteJson(memory.ops, FILES, oldRowsRewriter(BY));
  } catch (error) {
    if (!(error instanceof StoreUnreadable)) throw error;
    return { why: error.why, atItsLine: error.line === line, left: memory.files, files };
  }
  return null;
};

describe("the JSON store's rewrite refuses a row it can't read, changing nothing (R8)", () => {
  it("refuses a row of no kind any dalbo had, naming its log and line", async () => {
    // Arrange
    const odd = { type: "slikAsked", id: idOf("F"), author: VK7, ...rawRowOf("sliceAdded") };

    // Act
    const refused = await refusedWith(lineOf(odd));

    // Assert
    expect(refused?.why).toBe("slikAsked isn't a kind this dalbo knows");
    expect(refused?.atItsLine).toBe(true);
    expect(refused?.left).toStrictEqual(refused?.files);
  });

  it("refuses an old row not as its older kind had it, and a line that's no row", async () => {
    // Arrange
    const answers = { type: "slikAnswers", id: idOf("F"), author: VK7, ...rawRowOf("sliceAdded") };

    // Act
    const old = await refusedWith(lineOf(answers));

    // Assert
    expect(old?.why).toMatch(/^not a valid slikAnswers as an older dalbo wrote it/u);

    // Act
    const noRow = await refusedWith(lineOf({ type: "sliceAdded" }));

    // Assert
    expect(noRow?.why).toMatch(/^not a stored fact/u);
    expect([old?.atItsLine, noRow?.atItsLine]).toStrictEqual([true, true]);
    expect([old?.left, noRow?.left]).toStrictEqual([old?.files, noRow?.files]);
  });

  it("refuses a log holding a line that isn't JSON", async () => {
    // Act
    const refused = await refusedWith(fileTextSchema.parse("{not JSON\n"));

    // Assert
    expect(refused?.why).toMatch(/^not JSON/u);
    expect(refused?.atItsLine).toBe(true);
    expect(refused?.left).toStrictEqual(refused?.files);
  });
});
