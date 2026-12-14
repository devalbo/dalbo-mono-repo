import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  knownMigrations,
  listOfCopy,
  readMigrations,
  retried,
} from "../../../../src/facts/layout/migrations.ts";
import type { Migration } from "../../../../src/facts/layout/config.ts";
import { DALBO_SQLITE } from "../../../../src/facts/sqliteStore.ts";
import { VERSION_1, VERSION_2 } from "../../../helpers/storeConfigs.ts";
import {
  churningStore,
  holdingStore,
  scratchFolder,
  snapshot,
  sqliteIn,
  storeWithList,
} from "../../../helpers/storeFiles.ts";

let place: ReturnType<typeof scratchFolder>;
beforeEach(() => {
  place = scratchFolder();
});
afterEach(() => {
  place.done();
});

const FOUR = VERSION_1.slice(0, 4);

describe("this dalbo's migrations", () => {
  it("are version 1's five and the sixth, by name and hash, as drizzle reads them", () => {
    expect(knownMigrations(DALBO_SQLITE.migrations)).toEqual(VERSION_2);
  });
});

describe("a store's list, read changing nothing in its folder (choice 1; V8)", () => {
  it("reads a store closed cleanly", async () => {
    const file = sqliteIn(place.folder);
    storeWithList(file, FOUR);
    const before = snapshot(place.folder);
    expect(await readMigrations(file)).toEqual({ migrations: FOUR });
    expect(snapshot(place.folder)).toEqual(before);
  });

  it("reads what's only in the -wal of a store another process holds open", async () => {
    const file = sqliteIn(place.folder);
    const held = await holdingStore(file, VERSION_1);
    try {
      const before = snapshot(place.folder);
      expect(Object.keys(before).toSorted()).toEqual([
        "dalbo-db.sqlite",
        "dalbo-db.sqlite-shm",
        "dalbo-db.sqlite-wal",
      ]);
      expect(await readMigrations(file)).toEqual({ migrations: VERSION_1 });
      expect(snapshot(place.folder)).toEqual(before);
    } finally {
      await held.release();
    }
  });
});

describe("a store's list, from a -wal alone, an empty file, or what isn't one", () => {
  it("reads a -wal with no -shm beside it from a copy, making neither", async () => {
    const live = scratchFolder();
    try {
      const held = await holdingStore(sqliteIn(live.folder), VERSION_1);
      copyFileSync(sqliteIn(live.folder), sqliteIn(place.folder));
      copyFileSync(`${sqliteIn(live.folder)}-wal`, `${sqliteIn(place.folder)}-wal`);
      await held.release();
    } finally {
      live.done();
    }
    const file = sqliteIn(place.folder);
    const before = snapshot(place.folder);
    expect(await readMigrations(file)).toEqual({ migrations: VERSION_1 });
    expect(snapshot(place.folder)).toEqual(before);
  });

  it("reads an empty file as a list of none: its making was stopped", async () => {
    const file = sqliteIn(place.folder);
    writeFileSync(file, "");
    expect(await readMigrations(file)).toEqual({ migrations: [] });
    expect(
      Object.entries(snapshot(place.folder)).map(([name, at]) => [name, at.split(" ")[0]]),
    ).toEqual([["dalbo-db.sqlite", "0"]]);
  });

  it("refuses at once, in SQLite's words, what isn't a database or isn't a file (F2)", async () => {
    const file = sqliteIn(place.folder);
    writeFileSync(file, "not a database, but long enough to have a header's worth of bytes in it.");
    expect(await readMigrations(file, 1000)).toEqual({ unreadable: "file is not a database" });
    rmSync(file);
    mkdirSync(file);
    const started = Date.now();
    expect(await readMigrations(file, 1000)).toHaveProperty("unreadable");
    expect(Date.now() - started).toBeLessThan(500);
  });
});

describe("a store's list, read beside a busy store (choice 1)", () => {
  it("reads beside a process that writes, checkpoints, closes and opens without pause", async () => {
    const file = sqliteIn(place.folder);
    const churning = await churningStore(file, VERSION_1);
    try {
      const until = Date.now() + 1000;
      let reads = 0;
      while (Date.now() < until) {
        expect(await readMigrations(file)).toEqual({ migrations: VERSION_1 });
        reads += 1;
      }
      expect(reads).toBeGreaterThan(10);
    } finally {
      await churning.release();
    }
  });
});

/** Thrown where something not an Error is, which some libraries throw. */
class NotAnError {
  toString(): string {
    return "not an error";
  }
}

const sqliteError = (errcode: number, message: string): Error =>
  Object.assign(new Error(message), { errcode });

const locked = (): never => {
  throw sqliteError(5, "database is locked");
};

describe("what's tried again, and for how long (F2)", () => {
  it("tries SQLite's busy, locked, read-only and can't-open again, and a read the files moved under", async () => {
    // 261 is busy while the -wal is recovered, 517 busy on a snapshot: busy's extended codes; 264
    // read-only needing a recovery, as a reader with readonly_shm is given
    for (const errcode of [5, 6, 8, 14, 261, 264, 517]) {
      let tries = 0;
      const once = (): readonly Migration[] | null => {
        tries += 1;
        if (tries === 1) throw sqliteError(errcode, "for a moment");
        return tries === 2 ? null : FOUR;
      };
      expect(await retried(once, 1000)).toEqual({ migrations: FOUR });
      expect(tries).toBe(3);
    }
  });

  it("says it waited, and for what, once the wait is out", async () => {
    expect(await retried(locked, 20)).toEqual({
      unreadable: "database is locked, still after 20 ms",
    });
    expect(await retried(() => null, 20)).toEqual({
      unreadable: "the files kept changing while they were read, still after 20 ms",
    });
  });
});

const throwing =
  (error: unknown): (() => never) =>
  () => {
    throw error;
  };

describe("a copy's read (choice 1)", () => {
  it("is the files moved when one is gone by the time it's copied", () => {
    const file = sqliteIn(place.folder);
    storeWithList(file, FOUR);
    expect(listOfCopy(file)).toBeNull();
  });

  it("is SQLite's error when the copy isn't a database", () => {
    const file = sqliteIn(place.folder);
    writeFileSync(file, "x".repeat(200));
    writeFileSync(`${file}-wal`, "y".repeat(200));
    expect(() => listOfCopy(file)).toThrow("file is not a database");
  });
});

describe("what isn't tried again (F2)", () => {
  it("is unreadable at once, an error without SQLite's code too", async () => {
    let tries = 0;
    const once = (): never => {
      tries += 1;
      throw sqliteError(11, "database disk image is malformed");
    };
    expect(await retried(once, 1000)).toEqual({ unreadable: "database disk image is malformed" });
    expect(tries).toBe(1);
    expect(await retried(throwing(sqliteError(266, "disk I/O error")), 1000)).toEqual({
      unreadable: "disk I/O error",
    });
    expect(await retried(throwing(new Error("no code")), 1000)).toEqual({ unreadable: "no code" });
    expect(await retried(throwing(new NotAnError()), 1000)).toEqual({ unreadable: "not an error" });
    expect(await retried(throwing(new Error("")), 1000)).toEqual({ unreadable: "no words given" });
  });
});
