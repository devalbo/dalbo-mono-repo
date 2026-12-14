import { describe, expect, it } from "vitest";
import { jsonPathSchema } from "../../../../src/facts/json/fileOps.ts";
import { JournalLeft } from "../../../../src/facts/json/jsonWrite.ts";
import type { JsonStore } from "../../../../src/facts/json/jsonStore.ts";
import type { DalboFacts } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { factOf } from "../../../helpers/kindFacts.ts";
import { JSON_ROOT, type JsonStorage, jsonStorage } from "../../../helpers/jsonStores.ts";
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

/** The write stopped after `count` of its operations; the storage as the process left it. */
const stoppedAt = async (count: number): Promise<JsonStorage> => {
  const storage = await started();
  const store = await storage.open(AUTHOR);
  storage.last().stopAfter(count);
  await expect(store.write(WRITE)).rejects.toThrow();
  return storage;
};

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
  it("is undone before the lock goes, at every step: the logs as before it, no journal", async () => {
    const count = (await operationsOfTheWrite()).length;
    for (let at = 1; at <= count; at += 1) {
      const storage = await started();
      const store = await storage.open(AUTHOR);
      const before = new Map(storage.files);
      storage.last().failAt(at);
      await expect(store.write(WRITE)).rejects.toThrow("failed, by the test");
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
