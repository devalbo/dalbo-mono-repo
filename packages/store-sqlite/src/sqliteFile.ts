import { sqliteReason } from "./reason.ts";
import { accessSync, constants, lstatSync, realpathSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";
import {
  type DurationMs,
  StoreLocked,
  type LockTiming,
  type LockWaitMs,
  msSince,
  NEVER,
  type StoreFolder,
  storeFolderSchema,
} from "dalbo-facts";
import type { HoldingSqliteTimed, IsBusy, OpenedSqlite } from "./given.ts";
import type { LockFile, OpenableSqlite } from "./openableSqlite.ts";
import { StoreUnwritable, unwritablePathSchema } from "./unwritable.ts";
import type { SqliteFile } from "./sqliteStore.ts";

/**
 * The one way dalbo opens a SQLite file (slice-033, Design 1): no other file in `src/` makes a
 * `DatabaseSync`, or may import `node:sqlite` (the lint rule). Its wait for another's lock is always
 * said, and is there from the first statement on: set by a pragma after another statement, as it was,
 * that statement never waited, and two commands at once crashed.
 */

/** A SQLite file, open. Named here, so no other file needs `node:sqlite` for its type. */
export type SqliteConnection = DatabaseSync;

/** The codes a file, or its folder, that can't be written gives. */
const REFUSED: ReadonlySet<unknown> = new Set(["EACCES", "EPERM", "EROFS"]);

/** Whether a path can be written, asked once: asked first whether it's there, it could go in between. */
export type Asking = (path: string) => "yes" | "no" | "not there";

const askingNode: Asking = (path) => {
  try {
    accessSync(path, constants.W_OK);
    return "yes";
  } catch (error) {
    // Anything else, a folder's name that's a file's, say, is SQLite's to refuse.
    return REFUSED.has(error instanceof Error && "code" in error && error.code)
      ? "no"
      : "not there";
  }
};

/** The file a store's file leads to, where it's a link: SQLite keeps its `-wal` and `-shm` beside that one. */
const followed = (path: string): string => {
  try {
    return lstatSync(path).isSymbolicLink() ? realpathSync(path) : path;
  } catch {
    // Not there yet, or its link leads nowhere: SQLite's to make, or to refuse.
    return path;
  }
};

/**
 * Throws `StoreUnwritable`, SQLite not started, unless the file, its `-wal` and its `-shm` can be
 * written, or aren't there: SQLite takes the last two away as the last command closes. With either
 * gone it has to make one, so the folder is asked too.
 */
export const checkWritable = (file: OpenableSqlite, asking: Asking = askingNode): void => {
  if (file === ":memory:") return;
  const path = followed(typeof file === "string" ? file : fileURLToPath(new URL(file.href)));
  const checked = (each: string): ReturnType<Asking> => {
    const said = asking(each);
    if (said === "no") throw new StoreUnwritable(unwritablePathSchema.parse(each));
    return said;
  };
  checked(path);
  const beside = [checked(`${path}-wal`), checked(`${path}-shm`)];
  if (beside.includes("not there")) checked(dirname(path));
};

/**
 * The file opened, waiting `waitMs` for another's lock from its first statement on; first asked whether
 * it can be written, `StoreUnwritable` if not, for a read too (slice-031a). A URL is given as a new one
 * of the same words, its query with it: a branded one is read only, which Node's type isn't.
 */
export const openedSqlite: OpenedSqlite = (file, { waitMs, readOnly }) => {
  checkWritable(file);
  return new DatabaseSync(typeof file === "string" ? file : new URL(file.href), {
    timeout: waitMs,
    readOnly,
  });
};

/** The store folder's lock file opened, never waiting inside SQLite: read only, it still locks, so it isn't asked. */
export const openedLock = (file: LockFile): SqliteConnection =>
  new DatabaseSync(file, { timeout: NEVER });

/** SQLite's busy: another connection holds what's asked for. */
const BUSY = 5;

/** SQLite's result code, or null for what isn't SQLite's error. */
export const errcodeOf = (thrown: unknown): number | null =>
  thrown instanceof Error && "errcode" in thrown && typeof thrown.errcode === "number"
    ? thrown.errcode
    : null;

/** A result code without what extends it, its low byte: 261, busy while the `-wal` is recovered, is 5. */
export const primary = (code: number): number => code % 256;

/** Whether SQLite was busy: by the error's code, or its cause's, since Drizzle throws its own round SQLite's. */
export const isBusy: IsBusy = (thrown) => {
  const code = errcodeOf(thrown) ?? errcodeOf(thrown instanceof Error ? thrown.cause : null);
  return code !== null && primary(code) === BUSY;
};

/** The store's folder, which SQLite's file is in. */
export const folderOf = (file: SqliteFile): StoreFolder => storeFolderSchema.parse(dirname(file));

/** SQLite's lock on `file` not had in `waitMs`, as dalbo says it, by one that couldn't look who had it (`namedOnce`). */
export const sqliteLocked = (
  file: SqliteFile,
  waitMs: LockWaitMs,
  waitedMs: DurationMs,
): StoreLocked => new StoreLocked(folderOf(file), waitMs, { lock: "sqlite", waitedMs, seen: [] });

/**
 * `run`, SQLite's busy thrown as `StoreLocked`: round whatever can wait for another's lock. A `run`
 * that gives a promise doesn't compile: its error would come after this had returned. Ended busy, its
 * wait and the refusal are told; any other way, nothing is (slice-033a). What it throws is SQLite's own, never
 * drizzle's round it (slice-031b).
 */
export const lockedWhenBusy = <R>(
  file: SqliteFile,
  waitMs: LockWaitMs,
  { clock, times }: LockTiming,
  run: () => R extends PromiseLike<unknown> ? never : R,
): R => {
  const from = clock.now();
  try {
    return run();
  } catch (thrown) {
    if (!isBusy(thrown)) throw sqliteReason(thrown);
    const waitedMs = msSince(clock, from);
    times.waited("sqlite", waitedMs);
    times.refused("sqlite");
    throw sqliteLocked(file, waitMs, waitedMs);
  }
};

/**
 * `take`, the statement that takes SQLite's write lock: its wait told, had or refused. Gives what
 * tells the hold, called once the lock is let go.
 */
export const writeLocked = (
  file: SqliteFile,
  waitMs: LockWaitMs,
  timing: LockTiming,
  take: () => void,
): (() => void) => {
  const { clock, times } = timing;
  const from = clock.now();
  lockedWhenBusy(file, waitMs, timing, () => {
    take();
  });
  times.waited("sqlite", msSince(clock, from));
  const had = clock.now();
  return () => {
    times.held("sqlite", msSince(clock, had));
  };
};

/** `body` with every other writer of the file held off, for the backup's copy. */
export const holdingSqlite: HoldingSqliteTimed = (file, waitMs, body, timing) => {
  let letGo: (() => void) | null = null;
  try {
    // Closing ends the hold: its transaction wrote nothing, so there's nothing to keep or undo.
    using holder = openedSqlite(file, { waitMs, readOnly: false });
    letGo = writeLocked(file, waitMs, timing, () => {
      holder.exec("BEGIN IMMEDIATE");
    });
    return body();
  } finally {
    letGo?.();
  }
};
