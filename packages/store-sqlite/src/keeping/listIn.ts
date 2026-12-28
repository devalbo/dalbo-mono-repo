import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { type FilePath, filePathSchema, NEVER } from "dalbo-facts";
import { type Migration, migrationSchema } from "dalbo-store-interface";
import { z } from "zod";
import { type MigrationsUrl, migrationsUrlSchema } from "#src/openableSqlite.ts";
import { openedSqlite } from "#src/sqliteFile.ts";
import type { SqliteFile } from "#src/sqliteStore.ts";

/** A store's list as its file has it, read from the file or a copy of it, its folder left as it was. */

/** The list in the file at `url`, none where it has no table of them. */
export const listIn = (url: MigrationsUrl): readonly Migration[] => {
  // no wait inside SQLite: `retried` times it, trying the files again as they are then
  using db = openedSqlite(url, { waitMs: NEVER, readOnly: true });
  const table = db
    .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '__drizzle_migrations'")
    .get();
  if (table === undefined) return [];
  return db
    .prepare("SELECT name, hash FROM __drizzle_migrations ORDER BY id")
    .all()
    .map(({ name, hash }) => migrationSchema.parse({ name, hash }));
};

/** How a file is asked of SQLite: as it is, sharing its `-shm` unwritten, or as one nobody writes. */
type HowAsked = "" | "?mode=ro&readonly_shm=1" | "?immutable=1";

export const urlOf = (path: FilePath, query: HowAsked): MigrationsUrl => {
  const url = pathToFileURL(path);
  url.search = query;
  return migrationsUrlSchema.parse(url);
};

/** A file that isn't there any more, as Node says it. */
const goneSchema = z.looseObject({ code: z.literal("ENOENT") });

/**
 * A copy of the file and its `-wal`, read where it can't change, then deleted. Read and written
 * whole, not by `copyFileSync`: a `-wal` truncated by a checkpoint while libuv copies it leaves its
 * copy waiting for bytes that never come.
 */
export const listOfCopy = (file: SqliteFile): readonly Migration[] | null => {
  const folder = mkdtempSync(join(tmpdir(), "dalbo-look-"));
  try {
    const copy = filePathSchema.parse(join(folder, "dalbo-db.sqlite"));
    writeFileSync(copy, readFileSync(file));
    writeFileSync(`${copy}-wal`, readFileSync(`${file}-wal`));
    return listIn(urlOf(copy, ""));
  } catch (error) {
    // the -wal checkpointed away, or the file moved, since it was looked at: the files moved
    if (goneSchema.safeParse(error).success) return null;
    throw error;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};
