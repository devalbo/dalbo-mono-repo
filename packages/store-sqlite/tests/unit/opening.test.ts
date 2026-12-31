import { NODE_TIMING, sliceAddedFact, waitOf } from "dalbo-facts/shared-test";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { StoreLocked, type Written } from "dalbo-facts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
} from "dalbo-store-sqlite";
import { madeFile } from "#tests/helpers/madeFile.ts";

/** slice-033's bug 1: a file held while a store is opened is waited for, and then said as a held lock. */

/** Every reader and writer held off, as a store being opened or recovered holds them. */
const heldWhole = (file: SqliteFile): DatabaseSync => {
  const holder = new DatabaseSync(file);
  holder.exec(
    "PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held (x); COMMIT; BEGIN IMMEDIATE; DROP TABLE held; COMMIT",
  );
  return holder;
};

/** What `run` threw, and how long it took. */
const refusedIn = async (run: () => Promise<Written | null>) => {
  const began = performance.now();
  try {
    await run();
  } catch (error) {
    return { thrown: error, ms: performance.now() - began };
  }
  throw new Error("nothing was thrown");
};

describe("a SQLite store opened while its file is held", () => {
  it("waits for it as long as it's told, then says SQLite's lock was held", async () => {
    // Arrange
    const file = madeFile();
    using holder = heldWhole(file);

    // Act
    const { thrown, ms } = await refusedIn(() => {
      openSqliteStore(DALBO_SQLITE, file, null, waitOf(120), NODE_TIMING);
      return Promise.resolve(null);
    });

    // Assert
    expect(holder.isOpen).toBe(true);
    expect(thrown).toBeInstanceOf(StoreLocked);
    expect(thrown).toMatchObject({ held: "sqlite", waitMs: 120 });
    expect(ms).toBeGreaterThanOrEqual(100);
  });

  it("is made, or brought up, no sooner", async () => {
    // Arrange
    const file = madeFile();
    using holder = heldWhole(file);

    // Act
    const { thrown } = await refusedIn(() => {
      makeSqliteStore(DALBO_SQLITE, file, waitOf(20), NODE_TIMING);
      return Promise.resolve(null);
    });

    // Assert
    expect(holder.isOpen).toBe(true);
    expect(thrown).toBeInstanceOf(StoreLocked);
  });
});

describe("a SQLite store open, then its file held", () => {
  it("says so of a write, which keeps nothing, and works once it's let go", async () => {
    // Arrange
    const file = madeFile();
    const store = openSqliteStore(DALBO_SQLITE, file, null, waitOf(20), NODE_TIMING);
    const holder = new DatabaseSync(file);
    holder.exec("BEGIN IMMEDIATE");

    // Act
    const { thrown } = await refusedIn(() => store.write([sliceAddedFact({})]));

    // Assert
    expect(thrown).toBeInstanceOf(StoreLocked);
    await expect(store.list("sliceAdded")).resolves.toStrictEqual([]);

    // Arrange
    holder.close();

    // Act, Assert
    await expect(store.write([sliceAddedFact({})])).resolves.toMatchObject({ written: 1 });
    await store[Symbol.asyncDispose]();
  });
});
