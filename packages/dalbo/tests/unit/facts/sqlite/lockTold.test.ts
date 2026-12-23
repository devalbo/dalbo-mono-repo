import { DatabaseSync } from "node:sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import { retried } from "../../../../src/facts/layout/migrations.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { holdingSqlite, lockedWhenBusy } from "../../../../src/facts/sqliteFile.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
  type SqliteFile,
} from "../../../../src/facts/sqliteStore.ts";
import type { LockTiming } from "../../../../src/recording/usage/lockTimings.contract.ts";
import { steppedClock, waitOf } from "../../../helpers/locks/memoryLock.ts";
import { NODE_TIMING, toldBy } from "../../../helpers/locks/timed.ts";
import { sliceAddedFact } from "../../../helpers/sliceFacts.ts";
import { scratchFolder } from "../../../helpers/folders.ts";
import { sqliteIn } from "../../../helpers/sqlite/sqliteFiles.ts";

/** SQLite's lock, told where it's taken, refused and let go (slice-033a). */

let file: SqliteFile;
beforeEach(() => {
  file = sqliteIn(scratchFolder().folder);
});

/** Each reading 5 ms after the one before, so a time is how many readings it spans. */
const ticking = () => {
  let at = 0;
  return { ...steppedClock(), now: () => (at += 5) };
};

const busy = (): Error => Object.assign(new Error("database is locked"), { errcode: 5 });
/** A lock had: read before, as its statement runs, and after. */
const HAD = { what: "waited", lock: "sqlite", ms: 10 };
const WAITED = { what: "waited", lock: "sqlite", ms: 5 };
const HELD = { what: "held", lock: "sqlite", ms: 5 };
const REFUSED = { what: "refused", lock: "sqlite", ms: null };

/** What's told of a write, by a store made and open. */
const written = async (run: (timing: LockTiming) => Promise<unknown>) => {
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  const { timing, told } = toldBy(ticking());
  await run(timing).catch(() => null);
  return told.map(({ what }) => what);
};

describe("SQLite's lock, told of a write", () => {
  it("its wait, then its hold, once a transaction, however many writes are in it", async () => {
    const told = await written(async (timing) => {
      await using store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, timing);
      await store.exclusive(async () => {
        await store.write([sliceAddedFact()]);
        await store.write([sliceAddedFact({ sliceId: "slice-002" })]);
      });
      await store.list("sliceAdded");
    });
    expect(told).toEqual(["waited", "held"]);
  });

  it("its hold too when the body fails", async () => {
    const told = await written(async (timing) => {
      await using store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, timing);
      await store.exclusive(() => Promise.reject(new Error("a full disk")));
    });
    expect(told).toEqual(["waited", "held"]);
  });

  it("its wait and the refusal, and no hold, while another writes", async () => {
    const told = await written(async (timing) => {
      using other = new DatabaseSync(file);
      other.exec("BEGIN IMMEDIATE");
      await using store = openSqliteStore(DALBO_SQLITE, file, null, waitOf(20), timing);
      await store.write([sliceAddedFact()]);
    });
    expect(told).toEqual(["waited", "refused"]);
  });
});

describe("SQLite's lock, told of what takes no write lock", () => {
  it("nothing, unless it ends busy", () => {
    const { timing, told } = toldBy(ticking());
    const wait = waitOf(20).ms();
    expect(lockedWhenBusy(file, wait, timing, () => 7)).toBe(7);
    expect(() =>
      lockedWhenBusy(file, wait, timing, () => {
        throw new Error("not busy");
      }),
    ).toThrow("not busy");
    expect(told).toEqual([]);
    expect(() =>
      lockedWhenBusy(file, wait, timing, () => {
        throw busy();
      }),
    ).toThrow(StoreLocked);
    expect(told).toEqual([WAITED, REFUSED]);
  });
});

describe("SQLite's lock, told of the backup's hold", () => {
  it("once the holder has closed, so another writes by then", () => {
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
    using other = new DatabaseSync(file);
    const { timing, told } = toldBy(ticking());
    const times = {
      ...timing.times,
      held: (...as: Parameters<typeof timing.times.held>) => {
        other.exec("BEGIN IMMEDIATE; ROLLBACK");
        timing.times.held(...as);
      },
    };
    holdingSqlite(file, waitOf(0).ms(), () => null, { ...timing, times });
    expect(told).toEqual([HAD, HELD]);
  });
});

describe("SQLite's lock, told of a migration", () => {
  it("its wait, taken and let go just before, then the migration as its hold", () => {
    const { timing, told } = toldBy(ticking());
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, timing);
    expect(told).toEqual([HAD, { ...HELD, ms: 10 }]);
  });

  it("the hold of one that fails as well", () => {
    const { timing, told } = toldBy(ticking());
    const migrations = migrationsFolderSchema.parse(scratchFolder().folder + "/none");
    expect(() => {
      makeSqliteStore({ ...DALBO_SQLITE, migrations }, file, TEN_SECONDS, timing);
    }).toThrow("none");
    expect(told).toEqual([HAD, { ...HELD, ms: 10 }]);
  });

  it("no hold when another gets in between the two, and holds it past the wait", () => {
    using other = new DatabaseSync(file);
    const { timing, told } = toldBy(ticking());
    const times = {
      ...timing.times,
      waited: (...as: Parameters<typeof timing.times.waited>) => {
        if (!other.isTransaction) other.exec("BEGIN IMMEDIATE");
        timing.times.waited(...as);
      },
    };
    expect(() => {
      makeSqliteStore(DALBO_SQLITE, file, waitOf(20), { ...timing, times });
    }).toThrow(StoreLocked);
    expect(told.map(({ what }) => what)).toEqual(["waited", "waited", "refused"]);
  });
});

/** What's told of a look busy at its first `tries`, on a clock moved by its own waits. */
const looked = async (tries: number, waitMs: number) => {
  let left = tries;
  const { timing, told } = toldBy(steppedClock());
  const once = () => {
    left -= 1;
    if (left >= 0) throw busy();
    return [];
  };
  const ended = await retried(file, once, waitOf(waitMs), timing).catch((e: unknown) => e);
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
