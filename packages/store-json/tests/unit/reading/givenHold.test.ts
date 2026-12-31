import {
  agentSchema,
  holdLock,
  type LockHold,
  type StoreFolder,
  storeFolderSchema,
  TEN_SECONDS,
} from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { sliceAddedFact, stateSetFact, steppedClock, timedBy } from "dalbo-facts/shared-test";
import { type JsonStorage, LOCK_FOLDER } from "#shared-test/index.ts";
import { jsonStorage } from "#tests/helpers/madeUp.ts";

/** The JSON store under a hold it's given, and refused one that isn't its own. */

const AUTHOR = agentSchema.parse("cl-vk7");

/** `body` holding `folder`'s lock, given the hold. */
const underLock = (
  storage: JsonStorage,
  folder: StoreFolder,
  body: (hold: LockHold) => Promise<void>,
): Promise<void> =>
  holdLock(
    { lock: storage.lock.port, timing: timedBy(steppedClock(0)), folder, lockWait: TEN_SECONDS },
    body,
  );

describe("the hold it's given (chosen 2)", () => {
  it("writes under a hold it was given, never taking the lock", async () => {
    // Arrange
    const storage = jsonStorage();

    // Act, Assert
    await underLock(storage, LOCK_FOLDER, async (hold) => {
      const store = await storage.open(AUTHOR, { held: hold });
      const tries = storage.lock.tries();
      await store.write([sliceAddedFact({})]);
      await store.exclusive(() => store.write([stateSetFact({})]));
      expect(storage.lock.tries()).toBe(tries);
      await expect(store.list("sliceStateSet")).resolves.toHaveLength(1);
    });
  });

  it("writes nothing for facts it holds, and has nothing to undo", async () => {
    // Arrange
    const storage = jsonStorage();

    // Act, Assert
    await underLock(storage, LOCK_FOLDER, async (hold) => {
      const store = await storage.open(AUTHOR, { held: hold });
      await store.writeHeld([sliceAddedFact({})], hold);
      const files = new Map(storage.files);
      const again = await store.writeHeld([sliceAddedFact({})], hold);
      expect(again.written).toBe(0);
      await again.undo();
      expect(storage.files).toStrictEqual(files);
    });
  });
});

describe("a hold that isn't the store's, or a lock another has (chosen 2)", () => {
  it("refuses a hold of another folder's lock", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    const other = storeFolderSchema.parse("/stores/other");

    // Act, Assert
    await underLock(storage, other, async (hold) => {
      await expect(store.writeHeld([sliceAddedFact({})], hold)).rejects.toThrow(
        "a hold of /stores/other's lock, not /stores/repo's",
      );
      await expect(store.keepHeld([], hold)).rejects.toThrow("not /stores/repo's");
    });
  });

  it("is refused STORE_LOCKED past the wait while another holds the lock", async () => {
    // Arrange
    const storage = jsonStorage();
    const store = await storage.open(AUTHOR);
    await storage.lock.port.tryTake(LOCK_FOLDER);

    // Act, Assert
    await expect(store.write([sliceAddedFact({})])).rejects.toThrow("another dalbo holds");
  });
});
