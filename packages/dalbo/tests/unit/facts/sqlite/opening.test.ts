import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  openSqliteStore,
  type SqliteFile,
} from "../../../../src/facts/sqliteStore.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { scratchFolder } from "../../../helpers/folders.ts";
import { sqliteIn } from "../../../helpers/sqlite/sqliteFiles.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { waitOf } from "../../../helpers/locks/memoryLock.ts";

/** slice-033's bug 1: a file held while a store is opened is waited for, and then said as a held lock. */

let file: SqliteFile;
beforeEach(() => {
  file = sqliteIn(scratchFolder().folder);
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
});

/** Every reader and writer held off, as a store being opened or recovered holds them. */
const heldWhole = (): DatabaseSync => {
  const holder = new DatabaseSync(file);
  holder.exec(
    "PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held (x); COMMIT; BEGIN IMMEDIATE; DROP TABLE held; COMMIT",
  );
  return holder;
};

/** What `run` threw, and how long it took. */
const refusedIn = async (run: () => unknown): Promise<{ thrown: unknown; ms: number }> => {
  const began = performance.now();
  try {
    await run();
  } catch (thrown) {
    return { thrown, ms: performance.now() - began };
  }
  throw new Error("nothing was thrown");
};

describe("a SQLite store opened while its file is held", () => {
  it("waits for it as long as it's told, then says SQLite's lock was held", async () => {
    using holder = heldWhole();
    const { thrown, ms } = await refusedIn(() =>
      openSqliteStore(DALBO_SQLITE, file, null, waitOf(120), NODE_TIMING),
    );
    expect(holder.isOpen).toBe(true);
    expect(thrown).toBeInstanceOf(StoreLocked);
    expect(thrown).toMatchObject({ held: "sqlite", waitMs: 120 });
    expect(ms).toBeGreaterThanOrEqual(100);
  });

  it("is made, or brought up, no sooner", async () => {
    using holder = heldWhole();
    const { thrown } = await refusedIn(() => {
      makeSqliteStore(DALBO_SQLITE, file, waitOf(20), NODE_TIMING);
    });
    expect(holder.isOpen).toBe(true);
    expect(thrown).toBeInstanceOf(StoreLocked);
  });
});

describe("a SQLite store open, then its file held", () => {
  it("says so of a write, which keeps nothing, and works once it's let go", async () => {
    const store = openSqliteStore(DALBO_SQLITE, file, null, waitOf(20), NODE_TIMING);
    const holder = new DatabaseSync(file);
    holder.exec("BEGIN IMMEDIATE");
    const { thrown } = await refusedIn(() => store.write([sliceAddedFact()]));
    expect(thrown).toBeInstanceOf(StoreLocked);
    expect(await store.list("sliceAdded")).toEqual([]);
    holder.close();
    expect(await store.write([sliceAddedFact()])).toMatchObject({ written: 1 });
    await store[Symbol.asyncDispose]();
  });
});
