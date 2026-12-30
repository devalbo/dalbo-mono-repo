import { pathToFileURL } from "node:url";
import { migrationsUrlSchema } from "#src/openableSqlite.ts";
import { NODE_TIMING, waitOf } from "dalbo-facts/shared-test";
import { DatabaseSync } from "node:sqlite";
import { drizzle } from "drizzle-orm/node-sqlite";
import { describe, expect, expectTypeOf, it, vi } from "vitest";
import { StoreLocked, TEN_SECONDS } from "dalbo-facts";
import { holdingSqlite, lockedWhenBusy, openedSqlite } from "#src/sqliteFile.ts";
import { SQLITE_TABLES } from "#src/tables/sqliteTables.ts";
import { madeFile } from "#tests/helpers/madeFile.ts";

const WAIT = waitOf(20).ms();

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
    const waited = { file: madeFile(), waitMs: WAIT, timing: NODE_TIMING };

    // Act, Assert
    expect(lockedWhenBusy(waited, () => 7)).toBe(7);
    expect(() =>
      lockedWhenBusy(waited, () => {
        throw new Error("from SQLite");
      }),
    ).toThrow("from SQLite");
  });

  it("is refused by its type when it gives a promise, whose error would come after", () => {
    // Arrange
    const running = expectTypeOf(lockedWhenBusy<Promise<7>>).parameter(1);

    // Act, Assert
    expectTypeOf(lockedWhenBusy<7>)
      .parameter(1)
      .returns.toEqualTypeOf<7>();
    running.returns.toBeNever();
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
      lockedWhenBusy({ file, waitMs: WAIT, timing: NODE_TIMING }, () =>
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
