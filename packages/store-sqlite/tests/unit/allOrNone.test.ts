import { CommitFailed, StoreWriteError, TEN_SECONDS } from "dalbo-facts";
import { DALBO_SQLITE, openSqliteStore, sqliteFileSchema } from "#src/sqliteStore.ts";
import { NODE_TIMING, sliceAddedFact, stateSetFact } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";
import { failingCommitsIn, refusingIn } from "#shared-test/sqliteFaults.ts";
import { madeFile } from "#tests/helpers/madeFile.ts";

/** A SQLite store's write kept whole or not at all, whatever refuses it, and what it's refused with. */

const MEMORY = sqliteFileSchema.parse(":memory:");

/** What `writing` is refused with, or null where it isn't. */
const refusalOf = async <T>(writing: Promise<T>) => {
  try {
    await writing;
    return null;
  } catch (error) {
    return error;
  }
};

describe("the sqlite store's writes, all or none (slice-003a1, Design 3)", () => {
  it("keeps none of a write refused partway under exclusive, the body returning, not throwing", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceStateSet", "ABORT");

    // Act
    // As signAndWriteWith does: the refusal comes back as a result, and the body returns.
    const refused = await store.exclusive(() =>
      refusalOf(store.write([sliceAddedFact({}), stateSetFact({})])),
    );

    // Assert
    expect(refused).toMatchObject({ message: "sqlite didn't take them (refused by the test)" });
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);

    // Act, Assert
    await expect(store.write([sliceAddedFact({ sliceId: "slice-002" })])).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await store[Symbol.asyncDispose]();
  });

  it("keeps none of a write refused partway outside exclusive", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceStateSet", "ABORT");

    // Act, Assert
    await expect(store.write([sliceAddedFact({}), stateSetFact({})])).rejects.toMatchObject({
      message: "sqlite didn't take them (refused by the test)",
    });
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's writes, their transaction ended by the refusal (slice-003a1, Design 3)", () => {
  it("keeps none of a write whose refusal ended the whole transaction, in it or not", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceStateSet", "ROLLBACK");

    // Act, Assert
    await expect(store.write([sliceAddedFact({}), stateSetFact({})])).rejects.toMatchObject({
      message: "sqlite didn't take them (refused by the test)",
    });
    // Under the lock, the refusal ends exclusive's transaction too, so its COMMIT finds none.
    await expect(
      store.exclusive(() => store.write([sliceAddedFact({}), stateSetFact({})]).catch(() => null)),
    ).rejects.toThrow(CommitFailed);
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await store[Symbol.asyncDispose]();
  });
});

/** What a held write waits on: Evolu, in the pair, refusing or storing. */
const failing = (): Promise<void> => Promise.reject(new Error("evolu refused"));
const passing = (): Promise<void> => Promise.resolve();

describe("the sqlite store's held write (slice-003a1, the pair's hold)", () => {
  it("keeps the write once what it waits on resolves, and undoes it when that throws", async () => {
    // Arrange
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);

    // Act, Assert
    await expect(store.writeHeld([sliceAddedFact({})], failing)).rejects.toThrow("evolu refused");
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await expect(store.writeHeld([sliceAddedFact({})], passing)).resolves.toMatchObject({
      written: 1,
      skipped: 0,
    });
    await expect(store.list("sliceAdded")).resolves.toHaveLength(1);
    await store[Symbol.asyncDispose]();
  });

  it("does the same under exclusive, a savepoint for each, the lock's COMMIT keeping the rest", async () => {
    // Arrange
    const store = openSqliteStore(DALBO_SQLITE, MEMORY, null, TEN_SECONDS, NODE_TIMING);

    // Act, Assert
    await store.exclusive(async () => {
      await expect(store.writeHeld([sliceAddedFact({})], failing)).rejects.toThrow("evolu refused");
      await store.writeHeld([sliceAddedFact({ sliceId: "slice-002" })], passing);
    });
    const rows = await store.list("sliceAdded");
    expect(rows.map((row) => row.sliceId)).toStrictEqual(["slice-002"]);
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's refusal, in SQLite's words (cl-rv1's sign-off, finding 2)", () => {
  it("names sqlite and gives SQLite's reason, not Drizzle's failed query", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    refusingIn(file, "sliceAdded", "ABORT");

    // Act
    const refused = await refusalOf(store.write([sliceAddedFact({})]));

    // Assert
    expect(refused).toBeInstanceOf(StoreWriteError);
    expect(refused).toMatchObject({
      store: "sqlite",
      heldBy: [],
      message: "sqlite didn't take them (refused by the test)",
    });
    await store[Symbol.asyncDispose]();
  });
});

describe("the sqlite store's COMMIT failing (slice-003a1, CommitFailed)", () => {
  it("undoes a write whose own COMMIT failed, and says sqlite didn't take it", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    failingCommitsIn(file, "sliceAdded");

    // Act
    const refused = await refusalOf(store.write([sliceAddedFact({})]));

    // Assert
    expect(refused).toBeInstanceOf(CommitFailed);
    expect(refused).toBeInstanceOf(StoreWriteError);
    expect(refused).toMatchObject({
      store: "sqlite",
      heldBy: [],
      message: "sqlite didn't take them (FOREIGN KEY constraint failed)",
    });
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await store[Symbol.asyncDispose]();
  });

  it("undoes everything exclusive's body wrote when its COMMIT fails", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, NODE_TIMING);
    failingCommitsIn(file, "sliceAdded");

    // Act, Assert
    await expect(
      store.exclusive(async () => {
        await store.write([stateSetFact({})]);
        await store.write([sliceAddedFact({})]);
      }),
    ).rejects.toThrow(CommitFailed);
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);
    await expect(store.list("sliceStateSet")).resolves.toStrictEqual([]);
    await store[Symbol.asyncDispose]();
  });
});
