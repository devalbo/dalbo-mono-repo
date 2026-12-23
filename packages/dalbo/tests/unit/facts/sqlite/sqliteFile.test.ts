import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/node-sqlite";
import { beforeEach, describe, expect, it } from "vitest";
import { StoreLocked } from "../../../../src/facts/json/storeLocked.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import {
  holdingSqlite,
  isBusy,
  lockedWhenBusy,
  openedSqlite,
} from "../../../../src/facts/sqliteFile.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  type SqliteFile,
} from "../../../../src/facts/sqliteStore.ts";
import { SQLITE_TABLES } from "../../../../src/facts/sqliteTables.ts";
import { waitOf } from "../../../helpers/locks/memoryLock.ts";
import { scratchFolder } from "../../../helpers/folders.ts";
import { sqliteIn } from "../../../helpers/sqlite/sqliteFiles.ts";

let file: SqliteFile;
beforeEach(() => {
  file = sqliteIn(scratchFolder().folder);
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
});

const WAIT = waitOf(20).ms();

/** SQLite's error, as Node throws it. */
const sqliteError = (errcode: number): Error =>
  Object.assign(new Error("from SQLite"), { errcode });

describe("SQLite's busy", () => {
  it("is told by its code's low byte, on the error or on what caused it", () => {
    for (const code of [5, 261, 517]) {
      expect(isBusy(sqliteError(code))).toBe(true);
      expect(isBusy(new Error("Drizzle's", { cause: sqliteError(code) }))).toBe(true);
    }
  });

  it("isn't any other code, an error with none, or what isn't an error", () => {
    for (const thrown of [
      sqliteError(6),
      sqliteError(14),
      new Error("database is locked"),
      "busy",
    ]) {
      expect(isBusy(thrown)).toBe(false);
    }
    expect(isBusy(Object.assign(new Error("a code in words"), { errcode: "5" }))).toBe(false);
  });
});

describe("what's run while the file may be held", () => {
  it("gives what it gave, and throws what isn't busy as it is", () => {
    expect(lockedWhenBusy(file, WAIT, NODE_TIMING, () => 7)).toBe(7);
    expect(() =>
      lockedWhenBusy(file, WAIT, NODE_TIMING, () => {
        throw sqliteError(11);
      }),
    ).toThrow("from SQLite");
  });

  it("is refused by its type when it gives a promise, whose error would come after", () => {
    // @ts-expect-error a promise isn't taken
    void lockedWhenBusy(file, WAIT, NODE_TIMING, () => Promise.resolve(7));
  });

  it("says the lock was held of a list whose file is held whole", () => {
    using reading = openedSqlite(file, { waitMs: WAIT, readOnly: false });
    using holder = new DatabaseSync(file);
    holder.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held (x); COMMIT;");
    const db = drizzle({ client: reading });
    expect(() =>
      lockedWhenBusy(file, WAIT, NODE_TIMING, (): readonly unknown[] =>
        db.select().from(SQLITE_TABLES.sliceAdded).all(),
      ),
    ).toThrow(StoreLocked);
  });
});

describe("the file held for a copy", () => {
  it("holds every other writer off while its body runs, and lets go however it ends", () => {
    using other = openedSqlite(file, { waitMs: WAIT, readOnly: false });
    const write = () => {
      other.exec("BEGIN IMMEDIATE; ROLLBACK;");
    };
    expect(
      holdingSqlite(
        file,
        WAIT,
        () => {
          expect(write).toThrow("database is locked");
          return "copied";
        },
        NODE_TIMING,
      ),
    ).toBe("copied");
    expect(() =>
      holdingSqlite(
        file,
        WAIT,
        () => {
          throw new Error("a full disk");
        },
        NODE_TIMING,
      ),
    ).toThrow("a full disk");
    write();
  });

  it("isn't had while another writes, and its body isn't run", () => {
    using other = openedSqlite(file, { waitMs: WAIT, readOnly: false });
    other.exec("BEGIN IMMEDIATE");
    let ran = false;
    expect(() =>
      holdingSqlite(
        file,
        WAIT,
        () => {
          ran = true;
          return "copied";
        },
        NODE_TIMING,
      ),
    ).toThrow(StoreLocked);
    expect(ran).toBe(false);
  });
});
