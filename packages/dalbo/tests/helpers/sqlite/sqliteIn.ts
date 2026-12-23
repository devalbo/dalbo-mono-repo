import { join } from "node:path";
import { type SqliteFile, sqliteFileSchema } from "../../../src/facts/sqliteStore.ts";

/** The SQLite store's own file, in `folder`. */
export const sqliteIn = (folder: string): SqliteFile =>
  sqliteFileSchema.parse(join(folder, "dalbo-db.sqlite"));
