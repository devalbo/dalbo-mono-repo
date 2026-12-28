import { type FilePath, TEN_SECONDS, filePathSchema } from "dalbo-facts";
import type { DatabaseSync } from "node:sqlite";
import type { OpenableSqlite } from "#src/openableSqlite.ts";
import { chmodSync } from "node:fs";
import { dirname } from "node:path";
import type { SqliteFile } from "#src/sqliteStore.ts";
import { openedSqlite } from "#src/sqliteFile.ts";

/** A SQLite file on a disk whose folder can't be written for a while. */

/** The folder a file's in. */
const folderOf = (file: SqliteFile): FilePath => filePathSchema.parse(dirname(file));

/** A folder made read-only while `body` runs, then writable again. */
const whileReadOnly = (folder: FilePath, body: () => void): void => {
  chmodSync(folder, 0o555);
  try {
    body();
  } finally {
    chmodSync(folder, 0o755);
  }
};

const opened = (file: OpenableSqlite, readOnly: boolean): DatabaseSync =>
  openedSqlite(file, { waitMs: TEN_SECONDS.ms(), readOnly });

/** The file opened and its write lock taken, and nothing written. */
const write = (file: SqliteFile): void => {
  using store = opened(file, false);
  store.exec("BEGIN IMMEDIATE; ROLLBACK");
};

export { folderOf, whileReadOnly, opened, write };
