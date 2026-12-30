import { logsRewritten } from "#src/facts/migrating/logsUp.ts";
import { OLD_FACTS, rewriteOld } from "#src/facts/migrating/rewrite.ts";
import { describe, expect, it } from "vitest";
import {
  blobSchema,
  type FactId,
  FACTS,
  type FactTypeName,
  factIdSchema,
  type Rewrite,
  fileTextSchema,
  agentSchema,
  JSON_STORE_FILES,
} from "dalbo-facts";
import { jsonFilesAt, readingAll, lineOf, logOf, placedSchema } from "dalbo-store-json";
import { migrationNameSchema, LineUnreadableError } from "dalbo-store-interface";
import { rawRowOf } from "dalbo-facts/shared-test";
import {
  JSON_ROOT,
  keepingOver,
  type MemoryFileOps,
  memoryFileOps,
} from "dalbo-store-json/shared-test";
import { DALBOS } from "#tests/helpers/jsonStores.ts";
import { storeOf, withMore } from "#tests/helpers/older/oldInLogs.ts";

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
  { type: "sliceAdded", id: idOf("E"), author: VK7, fields: rawRowOf("sliceAdded", {}) },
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

/** Its old rows rewritten, as `facts migrate` asks it of the store. */
const migrated = (memory: MemoryFileOps) =>
  logsRewritten(keepingOver(memory, DALBOS, {}), JSON_ROOT, BY);
/** The same, of rows that all read. */
const rewrittenIn = async (memory: MemoryFileOps): Promise<Rewrite> => {
  const up = await migrated(memory);
  if (up instanceof LineUnreadableError) throw up;
  return up;
};

/** The files after a whole run, and the operations it made. */
const wholeRun = async () => {
  const memory = memoryFileOps(new Map(storeOf(OLD)));
  await migrated(memory);
  return { files: new Map(memory.files), done: [...memory.done] };
};

/** The logs, and not what a run leaves to be put on pages, which has a name of its own each time. */
const logsIn = ({ files }: Pick<MemoryFileOps, "files">) =>
  new Map([...files].filter(([path]) => !path.includes(`/${JSON_STORE_FILES.pagesToWrite}/`)));

describe("the JSON store's old rows rewritten (slice-012c, R8)", () => {
  it("leaves every row this dalbo's, the old ones gone and the rewrite's written", async () => {
    // Arrange
    const memory = memoryFileOps(new Map(storeOf(OLD)));

    // Act
    const rewrite = await rewrittenIn(memory);

    // Assert
    const expected = await rewriteOld(OLD, BY);
    expect(rewrite.ids).toStrictEqual(expected.ids);
    const read = await readingAll(memory.ops, FILES, FACTS, null)();
    const ids = read.rows.map(({ stored }) => stored.id).toSorted();
    const kept = [idOf("E"), idOf("G"), ...expected.written.map(({ id }) => id)];
    expect(ids).toStrictEqual(kept.toSorted());
    expect(memory.files.has(FILES.journal)).toBe(false);
  });

  it("does nothing to a store with no old row: a rerun reads, and writes nothing", async () => {
    // Arrange
    const { files } = await wholeRun();
    const memory = memoryFileOps(new Map(files));

    // Act
    const again = await rewrittenIn(memory);

    // Assert
    expect(again.gone).toStrictEqual([]);
    expect(memory.files).toStrictEqual(files);
    expect(memory.done.filter((op) => !/^(?:read|list) /u.test(op))).toStrictEqual([]);
  });
});

/** The first row the rewrite writes. */
const firstWritten = async () => {
  const rewrite = await rewriteOld(OLD, BY);
  const [first] = rewrite.written;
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
    await migrated(memory);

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
    await migrated(memory);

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
      await migrated(stopped).catch(() => null);
      const next = memoryFileOps(new Map(stopped.files));
      await migrated(next);
      expect(logsIn(next), `stopped after ${String(count)}`).toStrictEqual(logsIn(whole));
    }
  });
});

describe("what a rewrite asks a store for", () => {
  it("is every kind there is, and the older ones too: a store may give no others", async () => {
    // Arrange
    const memory = memoryFileOps(new Map(storeOf(OLD)));
    const store = keepingOver(memory, DALBOS, {});
    const asked = new Set<FactTypeName>();
    const rowsAsWritten: typeof store.rowsAsWritten = (kinds) => {
      for (const kind of kinds.keys()) asked.add(kind);
      return store.rowsAsWritten(kinds);
    };

    // Act
    await logsRewritten({ ...store, rowsAsWritten }, JSON_ROOT, BY);

    // Assert
    expect([...asked]).toStrictEqual(Object.keys(OLD_FACTS));
  });
});

/** The slice's log. */
const ADDED = placedSchema.parse({ ...rawRowOf("sliceAdded", {}), type: "sliceAdded" });
const LOG = FILES.at(logOf(ADDED));

/**
 * How the rewrite refused a store with `text` after its slice's log's lines: why, whether at that line, and whether
 * the files are as they were; null where it wasn't refused.
 */
const refusedWith = async (text: ReturnType<typeof lineOf>) => {
  const old = storeOf(OLD);
  const line = old.get(LOG)?.split("\n").length;
  const files = withMore(old, LOG, text);
  const memory = memoryFileOps(new Map(files));
  const told = ({ why, line: found }: LineUnreadableError) => ({
    why,
    atItsLine: found === line,
    left: memory.files,
    files,
  });
  try {
    const up = await migrated(memory);
    return up instanceof LineUnreadableError ? told(up) : null;
  } catch (error) {
    if (!(error instanceof LineUnreadableError)) throw error;
    return told(error);
  }
};

describe("the JSON store's rewrite refuses a row it can't read, changing nothing (R8)", () => {
  it("refuses a row of no kind any dalbo had, naming its log and line", async () => {
    // Arrange
    const odd = { type: "slikAsked", id: idOf("F"), author: VK7, ...rawRowOf("sliceAdded", {}) };

    // Act
    const refused = await refusedWith(lineOf(odd));

    // Assert
    expect(refused?.why).toBe("slikAsked isn't a kind this dalbo knows");
    expect(refused?.atItsLine).toBe(true);
    expect(refused?.left).toStrictEqual(refused?.files);
  });

  it("refuses an old row not as its older kind had it, and a line that's no row", async () => {
    // Arrange
    const answers = {
      type: "slikAnswers",
      id: idOf("F"),
      author: VK7,
      ...rawRowOf("sliceAdded", {}),
    };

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
