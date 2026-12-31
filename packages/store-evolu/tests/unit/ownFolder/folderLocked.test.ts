import {
  timedBy,
  memoryLock,
  type MemoryLock,
  steppedClock,
  waitOf,
  sliceAddedFact,
} from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { databaseInMemory } from "#tests/helpers/inMemory.ts";
import { folderLocked } from "#src/folderLocked.ts";
import {
  holdLock,
  type LockHold,
  StoreLocked,
  TEN_SECONDS,
  agentSchema,
  storeFolderSchema,
} from "dalbo-facts";

/** Evolu alone under the store folder's lock (slice-033, Design 7; C1). */

const FOLDER = storeFolderSchema.parse("/stores/a");
const VK7 = agentSchema.parse("cl-vk7");

const lockedUnder = (held: LockHold | null, lock: MemoryLock) => {
  const inner = databaseInMemory(VK7);
  const by = {
    folder: FOLDER,
    held,
    lock: lock.port,
    timing: timedBy(steppedClock(0)),
    lockWait: waitOf(40),
  };
  return { store: folderLocked(inner, by), lock };
};

const locked = () => lockedUnder(null, memoryLock());

describe("Evolu alone, its folder's lock", () => {
  it(
    "is taken once for a write, a keep, and an exclusive with its writes; a list takes none",
    { tags: ["test-id:U-EVOLU-LOCKED-01"] },
    async () => {
      // Arrange
      const { store, lock } = locked();

      // Act
      await store.write([sliceAddedFact({})]);
      const afterWrite = lock.tries();
      await store.keep([]);
      const afterKeep = lock.tries();
      const heldInside = await store.exclusive(async () => {
        const held = lock.held.size;
        await store.write([sliceAddedFact({ sliceId: "slice-002" })]);
        await store.keep([]);
        return held;
      });
      const afterExclusive = lock.tries();

      // Assert
      await expect(store.list("sliceAdded")).resolves.toHaveLength(2);
      expect([afterWrite, afterKeep, afterExclusive, lock.tries()]).toStrictEqual([1, 2, 3, 3]);
      expect(heldInside).toBe(1);
      expect(lock.held.size).toBe(0);
    },
  );
});

describe("Evolu alone, its folder's lock held", () => {
  it(
    "held by another past the wait, refuses each, which writes nothing, and still lists",
    { tags: ["test-id:U-EVOLU-LOCKED-02", "guarantee:store/waits-then-says", "also-in:STORE-15"] },
    async () => {
      // Arrange
      const { store, lock } = locked();
      const release = await lock.port.tryTake(FOLDER);

      // Act, Assert
      await expect(store.write([sliceAddedFact({})])).rejects.toThrow(StoreLocked);
      await expect(store.exclusive(() => Promise.resolve())).rejects.toThrow(StoreLocked);
      await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);

      // Arrange
      await release?.();

      // Act, Assert
      await expect(store.write([sliceAddedFact({})])).resolves.toMatchObject({ written: 1 });
    },
  );

  it(
    "is never taken under the hold it was opened with",
    { tags: ["test-id:U-EVOLU-LOCKED-03"] },
    async () => {
      // Arrange
      const lock = memoryLock();

      // Act, Assert
      await holdLock(
        {
          lock: lock.port,
          timing: timedBy(steppedClock(0)),
          folder: FOLDER,
          lockWait: TEN_SECONDS,
        },
        async (hold) => {
          const { store } = lockedUnder(hold, lock);
          await store.exclusive(() => store.write([sliceAddedFact({})]));
          expect(lock.tries()).toBe(1);
        },
      );
    },
  );
});
