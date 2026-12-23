import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { JournalLeft } from "../../../../src/facts/json/jsonWrite.ts";
import { everyPageOver, jsonStorage } from "../../../helpers/json/madeUp.ts";
import { memoryFileOps } from "../../../helpers/json/memoryFileOps.ts";
import type { JsonStore } from "../../../../src/facts/json/jsonStore.ts";
import type { DalboFacts } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { factOf } from "../../../helpers/kindFacts.ts";
import { JSON_ROOT, type JsonStorage } from "../../../helpers/json/jsonStores.ts";
import { sliceAddedFact, stateSetFact } from "../../../helpers/sliceFacts.ts";

/**
 * Design 3 and 11: a write stopped after each of its file operations, and the replay of one
 * stopped after each of its own, hold all of the command's facts or none after the next open.
 */

const AUTHOR = agentSchema.parse("cl-vk7");
const JOURNAL = jsonPathSchema.parse(`${JSON_ROOT}/store/journal.jsonl`);
const BEFORE = sliceAddedFact();
const WRITE = [stateSetFact(), factOf("repoNamed"), factOf("agentAdded")];

/** How many of the write's facts the store holds: all, none, or (wrongly) some. */
const heldOf = async (store: JsonStore<DalboFacts>): Promise<number> => {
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
  await (await storage.open(AUTHOR)).write([BEFORE]);
  return storage;
};

/** The file operations the write under test makes, done whole, in order. */
const operationsOfTheWrite = async (): Promise<readonly string[]> => {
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
const stoppedAt = async (count: number): Promise<JsonStorage> => {
  const storage = await started();
  const store = await storage.open(AUTHOR);
  storage.last().stopAfter(count);
  await store.write(WRITE).catch(() => null);
  return storage;
};

/** How many of a write's operations are its facts': those up to its journal's last, then its pages'. */
const factsOperations = (operations: readonly string[]): number =>
  operations.findLastIndex((op) => op.endsWith(JOURNAL)) + 1;

/** The pages under the root, beside `store/`, by path. */
const pagesIn = (storage: JsonStorage): ReadonlyMap<string, string> =>
  new Map([...storage.files].filter(([path]) => !path.startsWith(`${JSON_ROOT}/store/`)));

/** The logs, by path: not the pages named stale, which an undo leaves for the next write to put right. */
const logsIn = (files: ReadonlyMap<string, string>): ReadonlyMap<string, string> =>
  new Map([...files].filter(([path]) => path.endsWith(".log.jsonl")));

/** The pages a store whole holding `held` of the write would have: the write all there, or not. */
const pagesHeld = async (held: number): Promise<ReadonlyMap<string, string>> => {
  const storage = await started();
  if (held > 0) await (await storage.open(AUTHOR)).write(WRITE);
  return pagesIn(storage);
};

const STALE = jsonPathSchema.parse(`${JSON_ROOT}/store/pages-stale.jsonl`);

describe("a write stopped after each operation (Design 11)", () => {
  it("holds all of its facts or none after the next open, the journal gone, the fact before kept", async () => {
    const count = (await operationsOfTheWrite()).length;
    expect(count).toBeGreaterThan(10);
    for (let at = 0; at < count; at += 1) {
      const storage = await stoppedAt(at);
      const reopened = await storage.open(AUTHOR);
      expect([0, WRITE.length]).toContain(await heldOf(reopened));
      expect(await reopened.list("sliceAdded")).toHaveLength(1);
      expect(storage.files.has(JOURNAL)).toBe(false);
    }
  });

  it("leaves its pages for the next write, which writes them as the facts held render them (Design 7)", async () => {
    const count = (await operationsOfTheWrite()).length;
    for (let at = 0; at < count; at += 1) {
      const storage = await stoppedAt(at);
      const reopened = await storage.open(AUTHOR);
      await reopened.write([BEFORE]);
      expect(pagesIn(storage)).toEqual(await pagesHeld(await heldOf(reopened)));
      expect(storage.files.has(STALE)).toBe(false);
    }
  });

  it("holds all or none when the replay, too, is stopped after each of its operations (G1)", async () => {
    const count = (await operationsOfTheWrite()).length;
    for (let at = 0; at < count; at += 1) {
      const storage = await stoppedAt(at);
      for (let replayAt = 0; replayAt < 12; replayAt += 1) {
        const files = new Map(storage.files);
        const again = jsonStorage();
        for (const [path, text] of files) again.files.set(path, text);
        await again.open(AUTHOR, { stopAfter: replayAt }).catch(() => null);
        expect([0, WRITE.length]).toContain(await heldOf(await again.open(AUTHOR)));
      }
    }
  });
});

describe("a write failing at a step, nothing stopped (chosen 1)", () => {
  it("is undone before the lock goes, at every step of its facts: the logs as before it, no journal", async () => {
    const count = factsOperations(await operationsOfTheWrite());
    for (let at = 1; at <= count; at += 1) {
      const storage = await started();
      const store = await storage.open(AUTHOR);
      const before = new Map(storage.files);
      storage.last().failAt(at);
      await expect(store.write(WRITE)).rejects.toThrow("failed, by the test");
      // the pages it was to write named stale, to be written as the facts are at the next write
      storage.files.delete(STALE);
      expect(storage.files).toEqual(before);
      expect(storage.lock.held.size).toBe(0);
    }
  });

  it("says, when its undo fails too, that the store may hold them after its next open, and it does", async () => {
    const firstAppend = (await operationsOfTheWrite()).findIndex((op) => op.startsWith("append"));
    const again = await started();
    const writing = await again.open(AUTHOR);
    again.last().stopAfter(firstAppend + 1);
    const refused = writing.write(WRITE);
    await expect(refused).rejects.toThrow(JournalLeft);
    await expect(refused).rejects.toThrow("it may hold them after its next open");
    expect(await heldOf(await again.open(AUTHOR))).toBe(WRITE.length);
  });
});

describe("every page rendered over a write stopped with its journal left (slice-012c, part 8)", () => {
  it("replays the journal first, so the pages show the stopped write's facts", async () => {
    let storage = await stoppedAt(1);
    for (let count = 2; !storage.files.has(JOURNAL); count += 1) storage = await stoppedAt(count);
    const { ops } = memoryFileOps(storage.files);
    const { pages } = await everyPageOver(ops, false);
    expect(storage.files.has(JOURNAL)).toBe(false);
    expect(pages.map(({ found }) => found)).toContain("written");
    expect(
      storage.files.get(jsonPathSchema.parse(`${JSON_ROOT}/slices/slice-001/slice.md`)),
    ).toContain("sliceStateSet ");
  });
});

describe("a write undone once it's done, as the pair undoes one another store refused", () => {
  it("leaves every log as it was, and one it made gone", async () => {
    const storage = await started();
    const before = new Map(storage.files);
    const store = await storage.open(AUTHOR);
    await store.locking(async (hold) => {
      const written = await store.writeHeld(WRITE, hold);
      expect(await heldOf(store)).toBe(WRITE.length);
      await written.undo();
    });
    expect(await heldOf(store)).toBe(0);
    expect(logsIn(storage.files)).toEqual(logsIn(before));
  });

  it("stopped partway, is finished by the next open: all of the write is there, never some", async () => {
    const storage = await started();
    const store = await storage.open(AUTHOR);
    await store.locking(async (hold) => {
      const written = await store.writeHeld(WRITE, hold);
      storage.last().stopAfter(3);
      await expect(written.undo()).rejects.toThrow();
    });
    expect(await heldOf(await storage.open(AUTHOR))).toBe(WRITE.length);
  });
});
