import { DatabaseSync } from "node:sqlite";
import { type Mock, describe, expect, it, vi } from "vitest";
import { StoreLocked, TEN_SECONDS, type LockTiming } from "dalbo-facts";
import { holdingSqlite, lockedWhenBusy } from "#src/sqliteFile.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  migrationsFolderSchema,
  openSqliteStore,
  type SqliteFile,
} from "dalbo-store-sqlite";
import {
  steppedClock,
  waitOf,
  toldBy,
  sliceAddedFact,
  scratchFolder,
} from "dalbo-facts/shared-test";
import { madeFile, unmadeFile } from "#tests/helpers/madeFile.ts";

/** SQLite's lock, told where it's taken, refused and let go (slice-033a). */

/** Each reading 5 ms after the one before, so a time is how many readings it spans. */
const ticking = () => {
  const clock = steppedClock(0);
  const now: Mock<typeof clock.now> = vi.fn<typeof clock.now>(() => 5 * now.mock.calls.length);
  return { ...clock, now };
};

const busy = (): Error => Object.assign(new Error("database is locked"), { errcode: 5 });
/** A lock had: read before, as its statement runs, and after. */
const HAD = { what: "waited", lock: "sqlite", ms: 10 };
const WAITED = { what: "waited", lock: "sqlite", ms: 5 };
const HELD = { what: "held", lock: "sqlite", ms: 5 };
const REFUSED = { what: "refused", lock: "sqlite", ms: null };

/** What's told of a write, by a store made and open. */
const written = async <T>(run: (file: SqliteFile, timing: LockTiming) => Promise<T>) => {
  const { timing, told } = toldBy(ticking());
  await run(madeFile(), timing).catch(() => null);
  return told.map(({ what }) => what);
};

/** A write begun on `other`, where none is under way. */
const writeBegun = (other: DatabaseSync) => {
  if (!other.isTransaction) other.exec("BEGIN IMMEDIATE");
};

describe("SQLite's lock, told of a write", () => {
  it("its wait, then its hold, once a transaction, however many writes are in it", async () => {
    // Act
    const told = await written(async (file, timing) => {
      await using store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, timing);
      await store.exclusive(async () => {
        await store.write([sliceAddedFact({})]);
        await store.write([sliceAddedFact({ sliceId: "slice-002" })]);
      });
      await store.list("sliceAdded");
    });

    // Assert
    expect(told).toStrictEqual(["waited", "held"]);
  });

  it("its hold too when the body fails", async () => {
    // Act
    const told = await written(async (file, timing) => {
      await using store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, timing);
      await store.exclusive(() => Promise.reject(new Error("a full disk")));
    });

    // Assert
    expect(told).toStrictEqual(["waited", "held"]);
  });

  it("its wait and the refusal, and no hold, while another writes", async () => {
    // Act
    const told = await written(async (file, timing) => {
      using other = new DatabaseSync(file);
      other.exec("BEGIN IMMEDIATE");
      await using store = openSqliteStore(DALBO_SQLITE, file, null, waitOf(20), timing);
      await store.write([sliceAddedFact({})]);
    });

    // Assert
    expect(told).toStrictEqual(["waited", "refused"]);
  });
});

describe("SQLite's lock, told of a write after an exclusive body", () => {
  it("a wait and a hold of its own, whether the body was kept or undone", async () => {
    // Act
    const told = await written(async (file, timing) => {
      await using store = openSqliteStore(DALBO_SQLITE, file, null, TEN_SECONDS, timing);
      await store.exclusive(() => Promise.resolve());
      await store.write([sliceAddedFact({})]);
      await store.exclusive(() => Promise.reject(new Error("a full disk"))).catch(() => null);
      await store.write([sliceAddedFact({ sliceId: "slice-002" })]);
    });

    // Assert
    expect(told).toStrictEqual([
      "waited",
      "held",
      "waited",
      "held",
      "waited",
      "held",
      "waited",
      "held",
    ]);
  });
});

describe("SQLite's lock, told of what takes no write lock", () => {
  it("nothing, unless it ends busy", () => {
    // Arrange
    const file = unmadeFile();
    const { timing, told } = toldBy(ticking());
    const waited = { file, waitMs: waitOf(20).ms(), timing };

    // Act, Assert
    expect(lockedWhenBusy(waited, () => 7)).toBe(7);
    expect(() =>
      lockedWhenBusy(waited, () => {
        throw new Error("not busy");
      }),
    ).toThrow("not busy");
    expect(told).toStrictEqual([]);
    expect(() =>
      lockedWhenBusy(waited, () => {
        throw busy();
      }),
    ).toThrow(StoreLocked);
    expect(told).toStrictEqual([WAITED, REFUSED]);
  });
});

describe("SQLite's lock, told of the backup's hold", () => {
  it("once the holder has closed, so another writes by then", () => {
    // Arrange
    const file = madeFile();
    using other = new DatabaseSync(file);
    const { timing, told } = toldBy(ticking());
    const times = {
      ...timing.times,
      held: (...as: Parameters<typeof timing.times.held>) => {
        other.exec("BEGIN IMMEDIATE; ROLLBACK");
        timing.times.held(...as);
      },
    };

    // Act
    holdingSqlite(file, waitOf(0).ms(), () => null, { ...timing, times });

    // Assert
    expect(told).toStrictEqual([HAD, HELD]);
  });
});

describe("SQLite's lock, told of a migration", () => {
  it("its wait, taken and let go just before, then the migration as its hold", () => {
    // Arrange
    const file = unmadeFile();
    const { timing, told } = toldBy(ticking());

    // Act
    makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, timing);

    // Assert
    expect(told).toStrictEqual([HAD, { ...HELD, ms: 10 }]);
  });

  it("the hold of one that fails as well", () => {
    // Arrange
    const file = unmadeFile();
    const { timing, told } = toldBy(ticking());
    const migrations = migrationsFolderSchema.parse(`${scratchFolder().folder}/none`);

    // Act, Assert
    expect(() => {
      makeSqliteStore({ ...DALBO_SQLITE, migrations }, file, TEN_SECONDS, timing);
    }).toThrow("none");
    expect(told).toStrictEqual([HAD, { ...HELD, ms: 10 }]);
  });

  it("no hold when another gets in between the two, and holds it past the wait", () => {
    // Arrange
    const file = unmadeFile();
    using other = new DatabaseSync(file);
    const { timing, told } = toldBy(ticking());
    const times = {
      ...timing.times,
      waited: (...as: Parameters<typeof timing.times.waited>) => {
        writeBegun(other);
        timing.times.waited(...as);
      },
    };

    // Act, Assert
    expect(() => {
      makeSqliteStore(DALBO_SQLITE, file, waitOf(20), { ...timing, times });
    }).toThrow(StoreLocked);
    expect(told.map(({ what }) => what)).toStrictEqual(["waited", "waited", "refused"]);
  });
});
