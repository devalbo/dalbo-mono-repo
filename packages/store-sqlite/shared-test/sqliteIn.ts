import { join } from "node:path";
import { storeFolderSchema } from "dalbo-facts";
import type { z } from "zod";
import { type SqliteFile, sqliteFileSchema } from "#src/sqliteStore.ts";

/** The SQLite store's own file, in `folder`. */
export const sqliteIn = (folder: z.input<typeof storeFolderSchema>): SqliteFile =>
  sqliteFileSchema.parse(join(storeFolderSchema.parse(folder), "dalbo-db.sqlite"));
