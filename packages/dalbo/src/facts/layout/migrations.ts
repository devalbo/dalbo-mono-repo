import { createHash } from "node:crypto";
import { mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import type { ReadMigrationsTimed } from "../../recording/usage/lockTimings.contract.ts";
import {
  type DurationMs,
  type FilePath,
  filePathSchema,
  type LockTiming,
  type LockWait,
  type LockWaitMs,
  msSince,
  namedOnce,
  NEVER,
  StoreLocked,
  type Clock,
  whyOf,
} from "dalbo-facts";
import {
  type MigrationsUrl,
  migrationsUrlSchema,
  errcodeOf,
  isBusy,
  openedSqlite,
  primary,
  sqliteLocked,
  unseenWait,
  StoreUnwritable,
  type MigrationsFolder,
  type SqliteFile,
} from "dalbo-store-sqlite";
import { KEPT_CHANGING, problemIn } from "#src/recording/trouble/problems.ts";
import type { StoreProblem } from "#src/recording/trouble/trouble.contract.ts";
import { type Migration, migrationSchema } from "./config.ts";
import {
  type FileStamp,
  fileStampSchema,
  type SqliteWords,
  sqliteWordsSchema,
  type StoreSeen,
} from "./version.ts";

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

/** What a try met: SQLite's words, and what was wrong as a report has it. */
interface Met {
  readonly words: SqliteWords;
  readonly problem: StoreProblem;
}

const unreadable = ({ words, problem }: Met): ListRead => ({ unreadable: words, problem });

/**
 * SQLite's busy, locked, read-only and can't-open: what a store being opened, closed or made gives a
 * moment. Compared by the primary code, the low byte, so the extended codes count too: a reader
 * beside a store being opened is given 261, busy while the `-wal` is recovered, and one that reads
 * with `readonly_shm` is given read-only (8) when the `-wal` needs a recovery it can't write.
 */
const MOMENTARY = new Set([5, 6, 8, 14]);

/** The file's stamp; null when it's absent. */
const stamp = (path: FilePath): FileStamp | null => {
  try {
    const at = statSync(path);
    return fileStampSchema.parse(`${String(at.ino)}:${String(at.size)}:${String(at.mtimeMs)}`);
  } catch {
    return null;
  }
};

/** Whether the file has something in it: one that's absent has nothing. */
const isFilled = (path: FilePath): boolean => {
  try {
    return statSync(path).size > 0;
  } catch {
    return false;
  }
};

const listIn = (url: MigrationsUrl): readonly Migration[] => {
  // no wait inside SQLite: `retried` times it, trying the files again as they are then
  using db = openedSqlite(url, { waitMs: NEVER, readOnly: true });
  const table = db
    .prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = '__drizzle_migrations'")
    .get();
  if (table === undefined) return [];
  return db
    .prepare("SELECT name, hash FROM __drizzle_migrations ORDER BY id")
    .all()
    .map((row) => migrationSchema.parse({ name: row["name"], hash: row["hash"] }));
};

/** How a file is asked of SQLite: as it is, sharing its `-shm` unwritten, or as one nobody writes. */
type HowAsked = "" | "?mode=ro&readonly_shm=1" | "?immutable=1";

const urlOf = (path: FilePath, query: HowAsked): MigrationsUrl => {
  const url = pathToFileURL(path);
  url.search = query;
  return migrationsUrlSchema.parse(url);
};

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
    if (error instanceof Error && "code" in error && error.code === "ENOENT") return null;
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
  const path = filePathSchema.parse(file);
  const wal = filePathSchema.parse(`${file}-wal`);
  const walled = isFilled(wal);
  if (walled && stamp(filePathSchema.parse(`${file}-shm`)) !== null) {
    return listIn(urlOf(path, "?mode=ro&readonly_shm=1"));
  }
  const before = `${String(stamp(path))}|${String(stamp(wal))}`;
  const list = walled ? listOfCopy(file) : listIn(urlOf(path, "?immutable=1"));
  return before === `${String(stamp(path))}|${String(stamp(wal))}` ? list : null;
};

/** How a look ended: what it read, or its refusal; and whether any try of it was busy. */
interface LookEnded {
  readonly gave: ListRead | StoreLocked;
  readonly met: boolean;
}

/** What an error says; SQLite may say nothing. */
const wordsOf = (error: unknown): SqliteWords =>
  sqliteWordsSchema.parse(whyOf(error) || "no words given");

const CHANGING: Met = {
  words: sqliteWordsSchema.parse("the files kept changing while they were read"),
  problem: KEPT_CHANGING,
};

const metWith = (error: unknown): Met => ({
  words: wordsOf(error),
  problem: problemIn(error instanceof Error ? error : new Error("not an error")),
});

/** Why it wasn't read, once the wait for it is out. */
const stillSaid = ({ words, problem }: Met, waitMs: LockWaitMs): ListRead =>
  unreadable({
    words: sqliteWordsSchema.parse(`${words}, still after ${String(waitMs)} ms`),
    problem,
  });

/** `once`, tried every 2 ms until it gives a list or `since`, the time it's been, is `waitMs`. */
const tried = async (
  file: SqliteFile,
  once: () => readonly Migration[] | null,
  waitMs: LockWaitMs,
  clock: Pick<Clock, "sleep">,
  since: () => DurationMs,
): Promise<LookEnded> => {
  let met = false;
  for (;;) {
    let waited = CHANGING;
    let busy = false;
    try {
      const list = once();
      if (list !== null) return { gave: { migrations: list }, met };
    } catch (error) {
      if (error instanceof StoreUnwritable) throw error;
      const code = errcodeOf(error);
      const now = metWith(error);
      if (code === null || !MOMENTARY.has(primary(code))) return { gave: unreadable(now), met };
      waited = now;
      busy = isBusy(error);
      met ||= busy;
    }
    if (since() >= waitMs) {
      const gave = busy ? sqliteLocked(file, waitMs, since()) : stillSaid(waited, waitMs);
      return { gave, met };
    }
    await clock.sleep(2);
  }
};

/**
 * Tries `once` until it gives a list: a try that gives null (the files moved under it), and
 * SQLite's momentary errors, are tried again every 2 ms for up to `lockWait`'s time. Busy past it,
 * another dalbo holds `file`: `StoreLocked`, never unreadable (slice-033). Anything else, or
 * another momentary one past the wait, is the file unreadable, in SQLite's words; but one that can't
 * be written is thrown on: it's a good store (slice-031a). Its wait is told
 * once, as the whole look ends, if any try was busy (slice-033a).
 */
export const retried = async (
  file: SqliteFile,
  once: () => readonly Migration[] | null,
  lockWait: LockWait,
  { clock, times }: LockTiming,
): Promise<ListRead> => {
  const from = clock.now();
  const { gave, met } = await tried(file, once, lockWait.ms(), clock, () => msSince(clock, from));
  if (met) times.waited(unseenWait(msSince(clock, from)));
  if (gave instanceof StoreLocked) {
    times.refused("sqlite");
    throw gave;
  }
  return gave;
};

/** A store's own list of migrations, changing nothing in its folder (choice 1). */
export const readMigrations: ReadMigrationsTimed = (file, lockWait, timing) =>
  namedOnce(timing, () => retried(file, () => tryList(file), lockWait, timing));
