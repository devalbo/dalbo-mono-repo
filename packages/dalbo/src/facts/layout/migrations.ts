import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { pathToFileURL } from "node:url";
import { NEVER } from "../lockWait.ts";
import { type MigrationsUrl, migrationsUrlSchema } from "../openableSqlite.ts";
import { errcodeOf, isBusy, openedSqlite, primary, sqliteLocked } from "../sqliteFile.ts";
import type { LockWait } from "../lockWait.ts";
import type { ReadMigrations } from "../storeHolding.contract.ts";
import type { MigrationsFolder, SqliteFile } from "../sqliteStore.ts";
import type { Migration } from "./config.ts";
import { migrationSchema } from "./config.ts";
import type { StoreSeen } from "./version.ts";
import { sqliteWordsSchema } from "./version.ts";

/**
 * Migrations: this dalbo's, from its folder, and a store's, from its own list, read while changing
 * nothing in the store's folder (slice-003a2c, Design 1; implementation, choice 1).
 */

/** This dalbo's migrations, as drizzle reads them: the folders by name, each hashed by its SQL. */
export const knownMigrations = (folder: MigrationsFolder): readonly Migration[] =>
  readdirSync(folder, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted()
    .map((name) =>
      migrationSchema.parse({
        name,
        hash: createHash("sha256")
          .update(readFileSync(join(folder, name, "migration.sql")))
          .digest("hex"),
      }),
    );

/** A store's list, or why SQLite couldn't read its file: not a database, malformed, not let in. */
export type ListRead = Exclude<StoreSeen["sqlite"], "absent">;

const unreadable = (words: string): ListRead => ({ unreadable: sqliteWordsSchema.parse(words) });

/**
 * SQLite's busy, locked, read-only and can't-open: what a store being opened, closed or made gives a
 * moment. Compared by the primary code, the low byte, so the extended codes count too: a reader
 * beside a store being opened is given 261, busy while the `-wal` is recovered, and one that reads
 * with `readonly_shm` is given read-only (8) when the `-wal` needs a recovery it can't write.
 */
const MOMENTARY = new Set([5, 6, 8, 14]);

/** A file's inode, size and time, to tell whether it moved while it was read; null when absent. */
const stamp = (path: string): string | null => {
  try {
    const at = statSync(path);
    return `${String(at.ino)}:${String(at.size)}:${String(at.mtimeMs)}`;
  } catch {
    return null;
  }
};

const sizeOf = (path: string): number => {
  try {
    return statSync(path).size;
  } catch {
    return 0;
  }
};

const listIn = (url: MigrationsUrl): readonly Migration[] => {
  // no wait inside SQLite: `retried` times it, trying the files again as they are then
  const db = openedSqlite(url, { waitMs: NEVER, readOnly: true });
  try {
    const table = db
      .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '__drizzle_migrations'")
      .get();
    if (table === undefined) return [];
    return db
      .prepare("SELECT name, hash FROM __drizzle_migrations ORDER BY id")
      .all()
      .map((row) => migrationSchema.parse({ name: row["name"], hash: row["hash"] }));
  } finally {
    db.close();
  }
};

const urlOf = (path: string, query: string): MigrationsUrl => {
  const url = pathToFileURL(path);
  url.search = query;
  return migrationsUrlSchema.parse(url);
};

const isGone = (error: unknown): boolean =>
  error instanceof Error && "code" in error && error.code === "ENOENT";

/**
 * A copy of the file and its `-wal`, read where it can't change, then deleted. Read and written
 * whole, not by `copyFileSync`: a `-wal` truncated by a checkpoint while libuv copies it leaves its
 * copy waiting for bytes that never come.
 */
export const listOfCopy = (file: SqliteFile): readonly Migration[] | null => {
  const folder = mkdtempSync(join(tmpdir(), "dalbo-look-"));
  try {
    const copy = join(folder, "dalbo-db.sqlite");
    writeFileSync(copy, readFileSync(file));
    writeFileSync(`${copy}-wal`, readFileSync(`${file}-wal`));
    return listIn(urlOf(copy, ""));
  } catch (error) {
    // the -wal checkpointed away, or the file moved, since it was looked at: the files moved
    if (isGone(error)) return null;
    throw error;
  } finally {
    rmSync(folder, { recursive: true, force: true });
  }
};

/**
 * One try at the list, by what's beside the file: a `-wal` with something in it and a `-shm`, read
 * as SQLite shares them, changing neither; no `-wal`, or an empty one, read as the whole of it; a
 * `-wal` with something in it and no `-shm`, read from a copy. Null when the files moved under it.
 */
const tryList = (file: SqliteFile): readonly Migration[] | null => {
  const wal = `${file}-wal`;
  const walled = sizeOf(wal) > 0;
  if (walled && stamp(`${file}-shm`) !== null) {
    return listIn(urlOf(file, "?mode=ro&readonly_shm=1"));
  }
  const before = `${String(stamp(file))}|${String(stamp(wal))}`;
  const list = walled ? listOfCopy(file) : listIn(urlOf(file, "?immutable=1"));
  return before === `${String(stamp(file))}|${String(stamp(wal))}` ? list : null;
};

/**
 * Tries `once` until it gives a list: a try that gives null (the files moved under it), and
 * SQLite's momentary errors, are tried again every 2 ms for up to `lockWait`'s time. Busy past it,
 * another dalbo holds `file`: `StoreLocked`, never unreadable (slice-033). Anything else, or
 * another momentary one past the wait, is the file unreadable, in SQLite's words.
 */
export const retried = async (
  file: SqliteFile,
  once: () => readonly Migration[] | null,
  lockWait: LockWait,
): Promise<ListRead> => {
  const waitMs = lockWait.ms();
  const until = Date.now() + waitMs;
  for (;;) {
    let waited = "the files kept changing while they were read";
    let busy = false;
    try {
      const list = once();
      if (list !== null) return { migrations: list };
    } catch (error) {
      const code = errcodeOf(error);
      const words = (error instanceof Error ? error.message : String(error)) || "no words given";
      if (code === null || !MOMENTARY.has(primary(code))) return unreadable(words);
      waited = words;
      busy = isBusy(error);
    }
    if (Date.now() >= until) {
      if (busy) throw sqliteLocked(file, waitMs);
      return unreadable(`${waited}, still after ${String(waitMs)} ms`);
    }
    await sleep(2);
  }
};

/** A store's own list of migrations, changing nothing in its folder (choice 1). */
export const readMigrations: ReadMigrations = (file, lockWait) =>
  retried(file, () => tryList(file), lockWait);
