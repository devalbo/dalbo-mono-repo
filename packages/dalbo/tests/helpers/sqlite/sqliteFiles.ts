import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { type SqliteFile, sqliteFileSchema } from "../../../src/facts/sqliteStore.ts";
import type { StoreFolder } from "../../../src/facts/storeWhere.ts";
import { type Helper, startedIn } from "../helperProcess.ts";

/** SQLite's own files, for a test: made with a list of migrations, and held or written by another process. */

/** A migration, as far as a store's list says it. */
interface Listed {
  readonly name: string;
  readonly hash: string;
}

export const sqliteIn = (folder: string): SqliteFile =>
  sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));

/** A SQLite file whose list is `list`, closed cleanly: no `-wal`, no `-shm` left. */
export const storeWithList = (file: SqliteFile, list: readonly Listed[]): void => {
  const db = new DatabaseSync(file);
  db.exec(
    "CREATE TABLE __drizzle_migrations (id INTEGER PRIMARY KEY, hash text NOT NULL, created_at numeric, name text, applied_at TEXT)",
  );
  const insert = db.prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)");
  for (const migration of list) insert.run(migration.name, migration.hash);
  db.close();
};

const rowsOf = (list: readonly Listed[]): readonly string[] =>
  list.map((m) => `${m.name}=${m.hash}`);

/**
 * A second process holding `file` open in WAL mode, its list written to the `-wal` and not
 * checkpointed, until it's released and has closed.
 */
export const holdingStore = (file: SqliteFile, list: readonly Listed[]): Promise<Helper> =>
  startedIn(import.meta.dirname, "holdStore.ts", [file, ...rowsOf(list)]);

/** A second process writing beside `file`'s list without pause, opening and closing it each time. */
export const churningStore = (file: SqliteFile, list: readonly Listed[]): Promise<Helper> =>
  startedIn(import.meta.dirname, "churnStore.ts", [file, ...rowsOf(list)]);

/** A second process writing rows to `file`'s table `t` without pause; its counts in `counts`. */
export const writingStore = (file: string, counts: string): Promise<Helper> =>
  startedIn(import.meta.dirname, "writeLoop.ts", [file, counts]);

/** A second process holding the folder's lock until it's released or killed. */
export const lockHolder = (folder: StoreFolder): Promise<Helper> =>
  startedIn(import.meta.dirname, "../locks/holdLock.ts", [folder]);
