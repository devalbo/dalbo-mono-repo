import { pathToFileURL } from "node:url";
import { migrationsUrlSchema } from "#src/openableSqlite.ts";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/node-sqlite";
import { describe, expect, it, vi } from "vitest";
import { StoreLocked, TEN_SECONDS } from "dalbo-facts";
import { holdingSqlite, lockedWhenBusy, openedSqlite } from "#src/sqliteFile.ts";
import { isBusy } from "#src/reason.ts";
import { SQLITE_TABLES } from "#src/tables/sqliteTables.ts";
import { madeFile } from "#tests/helpers/madeFile.ts";

const WAIT = waitOf(20).ms();

/** SQLite's error, as Node throws it. */
const sqliteError = (errcode: 5 | 6 | 11 | 14 | 261 | 517): Error =>
  Object.assign(new Error("from SQLite"), { errcode });

describe("SQLite's busy", () => {
  it("is told by its code's low byte, on the error or on what caused it", () => {
    // Act, Assert
    for (const busy of [sqliteError(5), sqliteError(261), sqliteError(517)]) {
      expect(isBusy(busy)).toBe(true);
      expect(isBusy(new Error("Drizzle's", { cause: busy }))).toBe(true);
    }
  });

  it("isn't any other code, an error with none, or what isn't an error", () => {
    // Act, Assert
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

describe("a file opened by its URL", () => {
  it("is the same file, its query kept: read only here", () => {
    // Arrange
    const file = madeFile();
    const made = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
    made.exec("CREATE TABLE t (x); INSERT INTO t VALUES (7)");
    made.close();
    const url = migrationsUrlSchema.parse(new URL(`${pathToFileURL(file).href}?mode=ro`));

    // Act
    const opened = openedSqlite(url, { waitMs: TEN_SECONDS.ms(), readOnly: false });

    // Assert
    const rows = opened.prepare("SELECT x FROM t").all();
    expect(rows.map(({ x }) => x)).toStrictEqual([7]);

    // Act, Assert
    expect(() => {
      opened.exec("INSERT INTO t VALUES (8)");
    }).toThrow("readonly");
    opened.close();
  });
});

describe("what's run while the file may be held", () => {
  it("gives what it gave, and throws what isn't busy as it is", () => {
    // Arrange
    const file = madeFile();

    // Act, Assert
    expect(lockedWhenBusy(file, WAIT, NODE_TIMING, () => 7)).toBe(7);
    expect(() =>
      lockedWhenBusy(file, WAIT, NODE_TIMING, () => {
        throw sqliteError(11);
      }),
    ).toThrow("from SQLite");
  });

  it("is refused by its type when it gives a promise, whose error would come after", () => {
    // Arrange
    const file = madeFile();

    // Act, Assert
    // @ts-expect-error a promise isn't taken
    void lockedWhenBusy(file, WAIT, NODE_TIMING, () => Promise.resolve(7));
  });

  it("says the lock was held of a list whose file is held whole", () => {
    // Arrange
    const file = madeFile();
    using reading = openedSqlite(file, { waitMs: WAIT, readOnly: false });
    using holder = new DatabaseSync(file);
    holder.exec("PRAGMA locking_mode = EXCLUSIVE; BEGIN IMMEDIATE; CREATE TABLE held (x); COMMIT;");
    const db = drizzle({ client: reading });

    // Act, Assert
    expect(() =>
      lockedWhenBusy(file, WAIT, NODE_TIMING, () =>
        db.select().from(SQLITE_TABLES.sliceAdded).all(),
      ),
    ).toThrow(StoreLocked);
  });
});

describe("the file held for a copy", () => {
  it("holds every other writer off while its body runs, and lets go however it ends", () => {
    // Arrange
    const file = madeFile();
    using other = openedSqlite(file, { waitMs: WAIT, readOnly: false });
    const write = () => {
      other.exec("BEGIN IMMEDIATE; ROLLBACK;");
    };

    // Act, Assert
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
    // Arrange
    const file = madeFile();
    using other = openedSqlite(file, { waitMs: WAIT, readOnly: false });
    other.exec("BEGIN IMMEDIATE");
    const body = vi.fn<() => "copied">(() => "copied");

    // Act, Assert
    expect(() => holdingSqlite(file, WAIT, body, NODE_TIMING)).toThrow(StoreLocked);
    expect(body).not.toHaveBeenCalled();
  });
});
