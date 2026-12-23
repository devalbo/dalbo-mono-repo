import { defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import type { SqliteFile } from "./sqliteStore.ts";

/** What dalbo opens as SQLite, a brand each, so one can't be opened as another (slice-033's contract). */

/** The store folder's lock file, `dalbo-store.lock`: empty, and only ever held. */
export const lockFileSchema = defaultBranded("LockFile", z.string().min(1)).schema();
export type LockFile = Inferred<typeof lockFileSchema>;

/** A store's file to list migrations from, its query (`?immutable=1`, `?mode=ro&readonly_shm=1`) given to SQLite as it is. */
export const migrationsUrlSchema = defaultBranded("MigrationsUrl", z.instanceof(URL)).schema();
export type MigrationsUrl = Inferred<typeof migrationsUrlSchema>;

/** What `openedSqlite` opens, a store's file; the lock's, `openedLock`. */
export type OpenableSqlite = SqliteFile | MigrationsUrl;
