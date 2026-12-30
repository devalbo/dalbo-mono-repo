import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { describe, expect, it } from "vitest";
import { type JsonPath, jsonPathSchema } from "#src/fileOps.ts";
import { StoreUndoFailedError } from "dalbo-store-interface";
import { everyPageOver, jsonStorage } from "#tests/helpers/madeUp.ts";
import {
  memoryFileOps,
  JSON_ROOT,
  type JsonStorage,
  operationDoneSchema,
} from "#shared-test/index.ts";
import type { JsonStore } from "#src/jsonStore.ts";
import { type DalboFacts, agentSchema } from "dalbo-facts";
import { factOf, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";

/**
 * Design 3 and 11: a write stopped after each of its file operations, and the replay of one
 * stopped after each of its own, hold all of the command's facts or none after the next open.
 */

const AUTHOR = agentSchema.parse("cl-vk7");
const JOURNAL = jsonPathSchema.parse(`${JSON_ROOT}/store/journal.jsonl`);
const BEFORE = sliceAddedFact({});
/** The next write, on a page of its own. */
const NEXT = sliceAddedFact({ sliceId: "slice-002" });
const WRITE = [stateSetFact({}), factOf("repoNamed", {}), factOf("agentAdded", {})];

const countSchema = counted("file operations, or facts held", z.int().nonnegative());
type Count = Inferred<typeof countSchema>;
type Operations = ReturnType<JsonStorage["last"]>["done"];
type Files = ReadonlyMap<JsonPath, FileOfMemory>;
type FileOfMemory = NonNullable<ReturnType<JsonStorage["files"]["get"]>>;
/** Each of `many` places, from `first`. */
const placesFrom = (first: 0 | 1, many: Count) =>
  Array.from({ length: many }, (_, at) => first + at);
const LEFT = `${JSON_ROOT}/store/pages-to-write/`;
/** What's been left to be put on pages. */
const leftIn = (storage: JsonStorage): readonly JsonPath[] =>
  [...storage.files.keys()].filter((path) => path.startsWith(LEFT));

/** How many of the write's facts the store holds: all, none, or (wrongly) some. */
const heldOf = async (store: JsonStore<DalboFacts>): Promise<Count> => {
  const lists = await Promise.all([
    store.list("sliceStateSet"),
    store.list("repoNamed"),
    store.list("agentAdded"),
  ]);
  return lists.reduce((sum, rows) => sum + rows.length, 0);
};

/** Storage holding one write already, so the write under test appends to a log that's there. */
const started = async (): Promise<JsonStorage> => {
  const storage = jsonStorage();
  const opened = await storage.open(AUTHOR);
  await opened.write([BEFORE]);
  return storage;
};

/** The file operations the write under test makes, done whole, in order. */
const operationsOfTheWrite = async (): Promise<Operations> => {
  const storage = await started();
  const store = await storage.open(AUTHOR);
  const from = storage.last().done.length;
  await store.write(WRITE);
  return storage.last().done.slice(from);
};

/**
 * The write stopped after `count` of its operations; the storage as the process left it. A stop
 * among its pages is a page not written, said, and the write goes on: so it may not be refused.
 */
const stoppedAt = async (count: Count): Promise<JsonStorage> => {
  const storage = await started();
  const store = await storage.open(AUTHOR);
  storage.last().stopAfter(count);
  await store.write(WRITE).catch(() => null);
  return storage;
};

/** The write stopped at the first of its operations, from the `from`th, that leaves its journal. */
const journalLeftFrom = async (from: Count): Promise<JsonStorage> => {
  const storage = await stoppedAt(from);
  return storage.files.has(JOURNAL) ? storage : journalLeftFrom(from + 1);
};

/** How many of a write's operations are its facts': those up to its journal's last, then its pages'. */
const factsOperations = (operations: Operations): Count =>
  operations.lastIndexOf(operationDoneSchema.parse(`sync ${JOURNAL}`)) + 1;

/** The pages under the root, beside `store/`, by path. */
const pagesIn = (storage: JsonStorage): Files =>
  new Map([...storage.files].filter(([path]) => !path.startsWith(`${JSON_ROOT}/store/`)));

/** The logs, by path: not what was left to be put on pages, which an undo leaves for the next write. */
const logsIn = (files: Files): Files =>
  new Map([...files].filter(([path]) => path.endsWith(".log.jsonl")));

/** The pages a store whole holding `held` of the write would have once the next is written: the write all there, or not. */
const pagesHeld = async (held: Count): Promise<Files> => {
  const storage = await started();
  const store = await storage.open(AUTHOR);
  if (held > 0) await store.write(WRITE);
  await store.write([NEXT]);
  return pagesIn(storage);
};

const STALE = jsonPathSchema.parse(`${JSON_ROOT}/store/pages-stale.jsonl`);

describe("a write stopped after each operation (Design 11)", () => {
  it("holds all of its facts or none after the next open, the journal gone, the fact before kept", async () => {
    // Arrange
    const operations = await operationsOfTheWrite();
    const count = operations.length;

    // Assert
    expect(count).toBeGreaterThan(10);

    // Act, Assert
    for (const at of placesFrom(0, count)) {
      const storage = await stoppedAt(at);
      const reopened = await storage.open(AUTHOR);
      const held = await heldOf(reopened);
      expect([0, WRITE.length]).toContain(held);
      await expect(reopened.list("sliceAdded")).resolves.toHaveLength(1);
      expect(storage.files.has(JOURNAL)).toBe(false);
    }
  });

  it("leaves its pages for the next write, which writes them as the facts held render them (Design 7)", async () => {
    // Arrange
    const operations = await operationsOfTheWrite();
    const count = operations.length;

    // Act, Assert
    for (const at of placesFrom(0, count)) {
      const storage = await stoppedAt(at);
      const reopened = await storage.open(AUTHOR);
      await reopened.write([NEXT]);
      const held = await heldOf(reopened);
      const pages = await pagesHeld(held);
      expect(pagesIn(storage)).toStrictEqual(pages);
      expect(leftIn(storage)).toStrictEqual([]);
      expect(storage.files.has(STALE)).toBe(false);
    }
  });
});

describe("a replay stopped after each operation (Design 11)", () => {
  it("holds all or none when the replay, too, is stopped after each of its operations (G1)", async () => {
    // Arrange
    const operations = await operationsOfTheWrite();
    const count = operations.length;

    // Act, Assert
    for (const at of placesFrom(0, count)) {
      const storage = await stoppedAt(at);
      for (const replayAt of placesFrom(0, 12)) {
        const files = new Map(storage.files);
        const again = jsonStorage();
        for (const [path, text] of files) again.files.set(path, text);
        await again.open(AUTHOR, { stopAfter: replayAt }).catch(() => null);
        const replayed = await again.open(AUTHOR);
        const held = await heldOf(replayed);
        expect([0, WRITE.length]).toContain(held);
      }
    }
  });
});

describe("a write failing at a step, nothing stopped (chosen 1)", () => {
  it("is undone before the lock goes, at every step of its facts: the logs as before it, no journal", async () => {
    // Arrange
    const operations = await operationsOfTheWrite();
    const count = factsOperations(operations);

    // Act, Assert
    for (const at of placesFrom(1, count)) {
      const storage = await started();
      const store = await storage.open(AUTHOR);
      const before = new Map(storage.files);
      storage.last().failAt(at);
      await expect(store.write(WRITE)).rejects.toThrow("failed, by the test");
      // what it was to put on pages may be left, to go with the next write's: none of its rows is in a log
      for (const path of leftIn(storage)) storage.files.delete(path);
      expect(storage.files).toStrictEqual(before);
      expect(storage.lock.held.size).toBe(0);
    }
  });

  it("says, when its undo fails too, that the store may hold them after its next open, and it does", async () => {
    // Arrange
    const operations = await operationsOfTheWrite();
    const firstAppend = operations.findIndex((op) => op.startsWith("append"));
    const again = await started();
    const writing = await again.open(AUTHOR);
    again.last().stopAfter(firstAppend + 1);

    // Act
    const refused = writing.write(WRITE);

    // Assert
    await expect(refused).rejects.toThrow(StoreUndoFailedError);
    await expect(refused).rejects.toThrow("it may hold them after its next open");
    const opened = await again.open(AUTHOR);
    const held = await heldOf(opened);
    expect(held).toBe(WRITE.length);
  });
});

describe("every page rendered over a write stopped with its journal left (slice-012c, part 8)", () => {
  it("replays the journal first, so the pages show the stopped write's facts", async () => {
    // Arrange
    const storage = await journalLeftFrom(1);
    const { ops } = memoryFileOps(storage.files, new Set());

    // Act
    const { pages } = await everyPageOver(ops, false);

    // Assert
    expect(storage.files.has(JOURNAL)).toBe(false);
    expect(pages.map(({ found }) => found)).toContain("written");
    expect(
      storage.files.get(jsonPathSchema.parse(`${JSON_ROOT}/slices/slice-001/slice.md`)),
    ).toContain("sliceStateSet ");
  });
});

describe("a write undone once it's done, as the pair undoes one another store refused", () => {
  it("leaves every log as it was, and one it made gone", async () => {
    // Arrange
    const storage = await started();
    const before = new Map(storage.files);
    const store = await storage.open(AUTHOR);

    // Act, Assert
    await store.locking(async (hold) => {
      const written = await store.writeHeld(WRITE, hold);
      const held = await heldOf(store);
      expect(held).toBe(WRITE.length);
      await written.undo();
    });
    await expect(heldOf(store)).resolves.toBe(0);
    expect(logsIn(storage.files)).toStrictEqual(logsIn(before));
  });

  it("stopped partway, is finished by the next open: all of the write is there, never some", async () => {
    // Arrange
    const storage = await started();
    const store = await storage.open(AUTHOR);

    // Act, Assert
    await store.locking(async (hold) => {
      const written = await store.writeHeld(WRITE, hold);
      storage.last().stopAfter(3);
      await expect(written.undo()).rejects.toThrow("stopped after");
    });
    const opened = await storage.open(AUTHOR);
    const held = await heldOf(opened);
    expect(held).toBe(WRITE.length);
  });
});
