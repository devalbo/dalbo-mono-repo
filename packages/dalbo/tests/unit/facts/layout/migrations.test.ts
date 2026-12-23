import { StoreUnwritable } from "../../../../src/facts/sqlite/unwritable.ts";
import { NODE_TIMING, timedBy, toldBy } from "../../../helpers/locks/timed.ts";
import { chmodSync, copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import {
  knownMigrations,
  listOfCopy,
  readMigrations,
  retried,
} from "../../../../src/facts/layout/migrations.ts";
import type { Migration } from "../../../../src/facts/layout/config.ts";
import { openedSqlite } from "../../../../src/facts/sqliteFile.ts";
import { DALBO_SQLITE, makeSqliteStore } from "../../../../src/facts/sqliteStore.ts";
import { VERSION_1, VERSION_4 } from "../../../helpers/storeConfigs.ts";
import {
  churningStore,
  holdingStore,
  sqliteIn,
  storeWithList,
} from "../../../helpers/sqlite/sqliteFiles.ts";
import { scratchFolder, snapshot } from "../../../helpers/folders.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { steppedClock, waitOf } from "../../../helpers/locks/memoryLock.ts";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import { storeFolderSchema } from "../../../../src/facts/storeWhere.ts";

let place: ReturnType<typeof scratchFolder>;
beforeEach(() => {
  place = scratchFolder();
});

const FOUR = VERSION_1.slice(0, 4);

describe("this dalbo's migrations", () => {
  it("are version 1's five, the sixth, the seventh and the eighth, by name and hash, as drizzle reads them", () => {
    expect(knownMigrations(DALBO_SQLITE.migrations)).toEqual(VERSION_4);
  });
});

describe("a store's list, read changing nothing in its folder (choice 1; V8)", () => {
  it("reads a store closed cleanly", async () => {
    const file = sqliteIn(place.folder);
    storeWithList(file, FOUR);
    const before = snapshot(place.folder);
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: FOUR });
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
      expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({
        migrations: VERSION_1,
      });
      expect(snapshot(place.folder)).toEqual(before);
    } finally {
      await held.release();
    }
  });
});

describe("a store's list, from a -wal alone, an empty file, or what isn't one", () => {
  it("reads a -wal with no -shm beside it from a copy, making neither", async () => {
    const live = scratchFolder();
    const held = await holdingStore(sqliteIn(live.folder), VERSION_1);
    copyFileSync(sqliteIn(live.folder), sqliteIn(place.folder));
    copyFileSync(`${sqliteIn(live.folder)}-wal`, `${sqliteIn(place.folder)}-wal`);
    await held.release();
    const file = sqliteIn(place.folder);
    const before = snapshot(place.folder);
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: VERSION_1 });
    expect(snapshot(place.folder)).toEqual(before);
  });

  it("reads an empty file as a list of none: its making was stopped", async () => {
    const file = sqliteIn(place.folder);
    writeFileSync(file, "");
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({ migrations: [] });
    expect(
      Object.entries(snapshot(place.folder)).map(([name, at]) => [name, at.split(" ")[0]]),
    ).toEqual([["dalbo-db.sqlite", "0"]]);
  });

  it("refuses at once, in SQLite's words, what isn't a database or isn't a file (F2)", async () => {
    const file = sqliteIn(place.folder);
    writeFileSync(file, "not a database, but long enough to have a header's worth of bytes in it.");
    expect(await readMigrations(file, waitOf(1000), NODE_TIMING)).toEqual({
      unreadable: "file is not a database",
    });
    rmSync(file);
    mkdirSync(file);
    const started = Date.now();
    expect(await readMigrations(file, waitOf(1000), NODE_TIMING)).toHaveProperty("unreadable");
    expect(Date.now() - started).toBeLessThan(500);
  });
});

describe("a store's list, read beside a busy store (choice 1)", () => {
  it("leaves this process able to write the file, another holding it open", async () => {
    const file = sqliteIn(place.folder);
    const holding = await holdingStore(file, VERSION_1);
    try {
      expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({
        migrations: VERSION_1,
      });
      // SQLite shares a file's -shm between a process's connections: one left open to read makes the next read-only.
      using writer = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
      writer.exec("BEGIN IMMEDIATE; ROLLBACK");
    } finally {
      await holding.release();
    }
  });

  it("reads beside a process that writes, checkpoints, closes and opens without pause", async () => {
    const file = sqliteIn(place.folder);
    const churning = await churningStore(file, VERSION_1);
    try {
      const until = Date.now() + 1000;
      let reads = 0;
      while (Date.now() < until) {
        expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toEqual({
          migrations: VERSION_1,
        });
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

/** The file a stubbed read is of. */
const HELD = sqliteIn("/stores/a");

const throwing =
  (error: unknown): (() => never) =>
  () => {
    throw error;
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
      expect(await retried(HELD, once, waitOf(1000), timedBy(steppedClock()))).toEqual({
        migrations: FOUR,
      });
      expect(tries).toBe(3);
    }
  });

  it("says it waited, and for what, once the wait is out", async () => {
    const cantOpen = throwing(sqliteError(14, "unable to open database file"));
    const clock = steppedClock();
    expect(await retried(HELD, cantOpen, waitOf(20), timedBy(clock))).toEqual({
      unreadable: "unable to open database file, still after 20 ms",
    });
    expect(clock.slept).toEqual(Array.from({ length: 10 }, () => 2));
    expect(await retried(HELD, () => null, waitOf(20), timedBy(steppedClock()))).toEqual({
      unreadable: "the files kept changing while they were read, still after 20 ms",
    });
  });

  it("says SQLite's lock was held, never that the file can't be read, once the wait is out (slice-033)", async () => {
    for (const errcode of [5, 261]) {
      const busy = throwing(sqliteError(errcode, "database is locked"));
      await expect(retried(HELD, busy, waitOf(20), timedBy(steppedClock()))).rejects.toThrow(
        new StoreLocked(storeFolderSchema.parse("/stores/a"), waitOf(20).ms(), "sqlite"),
      );
    }
  });
});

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
    expect(await retried(HELD, once, waitOf(1000), timedBy(steppedClock()))).toEqual({
      unreadable: "database disk image is malformed",
    });
    expect(tries).toBe(1);
    expect(
      await retried(
        HELD,
        throwing(sqliteError(266, "disk I/O error")),
        waitOf(1000),
        timedBy(steppedClock()),
      ),
    ).toEqual({
      unreadable: "disk I/O error",
    });
    expect(
      await retried(HELD, throwing(new Error("no code")), waitOf(1000), timedBy(steppedClock())),
    ).toEqual({
      unreadable: "no code",
    });
    expect(
      await retried(HELD, throwing(new NotAnError()), waitOf(1000), timedBy(steppedClock())),
    ).toEqual({
      unreadable: "not an error",
    });
    expect(
      await retried(HELD, throwing(new Error("")), waitOf(1000), timedBy(steppedClock())),
    ).toEqual({
      unreadable: "no words given",
    });
  });
});

describe("a store's file that can't be written, on disk", () => {
  it("isn't taken for one that's no database when its list is read", async () => {
    const file = sqliteIn(scratchFolder().folder);
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    chmodSync(file, 0o444);
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).rejects.toThrow(StoreUnwritable);
    chmodSync(file, 0o644);
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toHaveProperty("migrations");
  });
});

const WAITED = { what: "waited", lock: "sqlite", ms: 5 };

const REFUSED = { what: "refused", lock: "sqlite", ms: null };

const busy = (): Error => Object.assign(new Error("database is locked"), { errcode: 5 });

/** What's told of a look busy at its first `tries`, on a clock moved by its own waits. */
const looked = async (tries: number, waitMs: number) => {
  let left = tries;
  const { timing, told } = toldBy(steppedClock());
  const once = () => {
    left -= 1;
    if (left >= 0) throw busy();
    return [];
  };
  const ended = await retried(sqliteIn(place.folder), once, waitOf(waitMs), timing).catch(
    (e: unknown) => e,
  );
  return { ended, told };
};

describe("a look at the migrations, told once as it ends", () => {
  it("nothing when no try was busy; its whole wait when some were", async () => {
    expect((await looked(0, 100)).told).toEqual([]);
    const { ended, told } = await looked(3, 100);
    expect(ended).toEqual({ migrations: [] });
    expect(told).toEqual([{ ...WAITED, ms: 6 }]);
  });

  it("its wait, then the refusal, busy past it", async () => {
    const { ended, told } = await looked(99, 10);
    expect(ended).toBeInstanceOf(StoreLocked);
    expect(told).toEqual([{ ...WAITED, ms: 10 }, REFUSED]);
  });
});
