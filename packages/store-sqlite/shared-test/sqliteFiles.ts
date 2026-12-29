import { DatabaseSync } from "node:sqlite";
import type { SqliteFile } from "#src/sqliteStore.ts";
import type { Migration } from "dalbo-store-interface";

/** SQLite's own file, made with a list of migrations, for a test of what's read of it. */

/** A SQLite file whose list is `list`, closed cleanly: no `-wal`, no `-shm` left. */
export const storeWithList = (file: SqliteFile, list: readonly Migration[]): void => {
  const db = new DatabaseSync(file);
  db.exec(
    "CREATE TABLE __drizzle_migrations (id INTEGER PRIMARY KEY, hash text NOT NULL, created_at numeric, name text, applied_at TEXT)",
  );
  const insert = db.prepare("INSERT INTO __drizzle_migrations (name, hash) VALUES (?, ?)");
  for (const migration of list) insert.run(migration.name, migration.hash);
  db.close();
};
