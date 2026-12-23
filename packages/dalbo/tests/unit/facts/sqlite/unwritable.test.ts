import { chmodSync, realpathSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { pathToFileURL } from "node:url";
import { describe, expect, it } from "vitest";
import { readMigrations } from "../../../../src/facts/layout/migrations.ts";
import { TEN_SECONDS } from "../../../../src/facts/lockWait.ts";
import { migrationsUrlSchema } from "../../../../src/facts/openableSqlite.ts";
import { StoreUnwritable } from "../../../../src/facts/sqlite/unwritable.ts";
import { type Asking, checkWritable, openedSqlite } from "../../../../src/facts/sqliteFile.ts";
import {
  DALBO_SQLITE,
  makeSqliteStore,
  type SqliteFile,
  sqliteFileSchema,
} from "../../../../src/facts/sqliteStore.ts";
import { NODE_TIMING } from "../../../helpers/locks/timed.ts";
import { scratchFolder, snapshot } from "../../../helpers/folders.ts";
import { sqliteIn } from "../../../helpers/sqlite/sqliteFiles.ts";

/** A SQLite file dalbo can't write, found before SQLite opens it (slice-031a, item 54). */

const FILE = sqliteFileSchema.parse("/stores/a/dalbo-db.sqlite");

/** What's thrown of a file whose paths answer as `said`, "yes" unless it says; and each path asked, in order. */
const askedOf = (said: Readonly<Record<string, ReturnType<Asking>>>, file = FILE) => {
  const asked: string[] = [];
  let thrown: unknown = null;
  try {
    checkWritable(file, (path) => {
      asked.push(path);
      return said[path] ?? "yes";
    });
  } catch (error) {
    thrown = error;
  }
  return { asked, thrown };
};

const made = (): SqliteFile => {
  const file = sqliteIn(scratchFolder().folder);
  makeSqliteStore(DALBO_SQLITE, file, TEN_SECONDS, NODE_TIMING);
  return file;
};

describe("whether a store's file can be written", () => {
  it.each([FILE, `${FILE}-wal`, `${FILE}-shm`])("names %s when it's what can't be", (path) => {
    expect(askedOf({ [path]: "no" }).thrown).toMatchObject({ name: "StoreUnwritable", path });
  });

  it("asks nothing of the folder with both beside the file", () => {
    expect(askedOf({})).toEqual({ asked: [FILE, `${FILE}-wal`, `${FILE}-shm`], thrown: null });
  });

  it.each(["-wal", "-shm"])(
    "asks the folder with no %s in it, which SQLite has to make",
    (gone) => {
      const { thrown } = askedOf({ [`${FILE}${gone}`]: "not there", "/stores/a": "no" });
      expect(thrown).toMatchObject({ path: "/stores/a" });
    },
  );

  it("asks each path once, one gone as it's asked no refusal: SQLite takes both away as it closes", () => {
    const gone = askedOf({ [`${FILE}-wal`]: "not there", [`${FILE}-shm`]: "not there" });
    expect(gone).toEqual({
      asked: [FILE, `${FILE}-wal`, `${FILE}-shm`, "/stores/a"],
      thrown: null,
    });
  });

  it("asks nothing of a store in memory", () => {
    expect(askedOf({}, sqliteFileSchema.parse(":memory:"))).toEqual({ asked: [], thrown: null });
  });
});

/** A folder made read-only while `body` runs, then writable again. */
const whileReadOnly = (folder: string, body: () => void): void => {
  chmodSync(folder, 0o555);
  try {
    body();
  } finally {
    chmodSync(folder, 0o755);
  }
};

/** A store, and a link to its file from a folder of its own. */
const linked = () => {
  const file = made();
  const link = sqliteIn(scratchFolder().folder);
  symlinkSync(file, link);
  return { file, link };
};
/** The file opened and its write lock taken, and nothing written. */
const write = (file: SqliteFile): void => {
  using store = openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly: false });
  store.exec("BEGIN IMMEDIATE; ROLLBACK");
};

describe("a store's file that's a link (cl-vk7's review, 3)", () => {
  it("opens with the link's own folder read-only: SQLite writes nothing there", () => {
    const { link } = linked();
    whileReadOnly(dirname(link), () => {
      expect(() => {
        write(link);
      }).not.toThrow();
    });
  });

  it("is refused with the folder it leads to read-only, naming that one, and works again after", () => {
    const { file, link } = linked();
    const folder = realpathSync(dirname(file));
    whileReadOnly(folder, () => {
      expect(() => {
        write(link);
      }).toThrow(`${folder} can't be written`);
    });
    expect(() => {
      write(link);
    }).not.toThrow();
  });
});

describe("a store's file that can't be written, on disk", () => {
  it.each([true, false])("isn't opened, readOnly %s, and nothing is left beside it", (readOnly) => {
    const file = made();
    chmodSync(file, 0o444);
    const before = snapshot(dirname(file));
    const url = migrationsUrlSchema.parse(pathToFileURL(file));
    for (const each of [file, url]) {
      expect(() => openedSqlite(each, { waitMs: TEN_SECONDS.ms(), readOnly })).toThrow(
        StoreUnwritable,
      );
    }
    expect(snapshot(dirname(file))).toEqual(before);
  });

  it("isn't opened with a -shm left beside it, no -wal, and its folder read-only (cl-vk7's review, 2)", () => {
    const file = made();
    writeFileSync(`${file}-shm`, "");
    whileReadOnly(dirname(file), () => {
      expect(() => {
        write(file);
      }).toThrow(`${dirname(file)} can't be written`);
    });
  });

  it("isn't taken for one that's no database when its list is read", async () => {
    const file = made();
    chmodSync(file, 0o444);
    await expect(readMigrations(file, TEN_SECONDS, NODE_TIMING)).rejects.toThrow(StoreUnwritable);
    chmodSync(file, 0o644);
    expect(await readMigrations(file, TEN_SECONDS, NODE_TIMING)).toHaveProperty("migrations");
  });

  it("leaves what else is wrong with a path for SQLite to say", () => {
    const inside = sqliteFileSchema.parse(`${made()}/dalbo-db.sqlite`);
    expect(() => openedSqlite(inside, { waitMs: TEN_SECONDS.ms(), readOnly: false })).toThrow(
      "unable to open database file",
    );
  });
});
