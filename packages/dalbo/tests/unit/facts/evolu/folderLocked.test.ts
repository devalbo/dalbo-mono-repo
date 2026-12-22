import { timedBy } from "../../../helpers/locks/timed.ts";
import { describe, expect, it } from "vitest";
import { folderLocked } from "../../../../src/facts/evolu/folderLocked.ts";
import { holdLock, type LockHold } from "../../../../src/facts/json/lockHeld.ts";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { type DalboFacts, type FactId, FACTS } from "../../../../src/facts/schema.ts";
import { agentSchema } from "../../../../src/facts/sliceSchema.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";
import { memoryLock, steppedClock, waitOf } from "../../../helpers/locks/memoryLock.ts";
import { memoryStore, type Row } from "../../../helpers/memoryStore.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";

/** Evolu alone under the store folder's lock (slice-033, Design 7; C1). */

const FOLDER = storeFolderSchema.parse("/stores/a");
const VK7 = agentSchema.parse("cl-vk7");

const locked = (held: LockHold | null = null, lock = memoryLock()) => {
  const inner = memoryStore(FACTS, new Map<FactId, Row<DalboFacts>>(), VK7);
  const by = {
    folder: FOLDER,
    held,
    lock: lock.port,
    timing: timedBy(steppedClock()),
    lockWait: waitOf(40),
  };
  return { store: folderLocked(inner, by), lock };
};

describe("Evolu alone, its folder's lock", () => {
  it("is taken once for a write, a keep, and an exclusive with its writes; a list takes none", async () => {
    const { store, lock } = locked();
    await store.write([sliceAddedFact()]);
    expect(lock.tries()).toBe(1);
    await store.keep([]);
    expect(lock.tries()).toBe(2);
    await store.exclusive(async () => {
      expect(lock.held.size).toBe(1);
      await store.write([sliceAddedFact({ sliceId: "slice-002" })]);
      await store.keep([]);
    });
    expect(lock.tries()).toBe(3);
    expect(await store.list("sliceAdded")).toHaveLength(2);
    expect(lock.tries()).toBe(3);
    expect(lock.held.size).toBe(0);
  });

  it("held by another past the wait, refuses each, which writes nothing, and still lists", async () => {
    const { store, lock } = locked();
    const release = await lock.port.tryTake(FOLDER);
    await expect(store.write([sliceAddedFact()])).rejects.toThrow(StoreLocked);
    await expect(store.exclusive(() => Promise.resolve())).rejects.toThrow(StoreLocked);
    expect(await store.list("sliceAdded")).toEqual([]);
    await release?.();
    expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1 });
  });

  it("is never taken under the hold it was opened with", async () => {
    const lock = memoryLock();
    await holdLock(
      lock.port,
      timedBy(steppedClock()),
      FOLDER,
      async (hold) => {
        const { store } = locked(hold, lock);
        await store.exclusive(() => store.write([sliceAddedFact()]));
        expect(lock.tries()).toBe(1);
      },
      TEN_SECONDS,
    );
  });
});
