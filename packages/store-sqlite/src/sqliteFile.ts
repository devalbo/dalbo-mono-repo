import { isBusy, sqliteReason } from "./reason.ts";
import { accessSync, constants, lstatSync, realpathSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { backup, DatabaseSync } from "node:sqlite";
import {
  type DurationMs,
  type FilePath,
  filePathSchema,
  StoreLocked,
  type LockTiming,
  type LockWaitMs,
  msSince,
  NEVER,
  type StoreFolder,
  storeFolderSchema,
  type WaitSeen,
} from "dalbo-facts";
import type { HoldingSqliteTimed, OpenedSqlite } from "./given.ts";
import type { LockFile, OpenableSqlite } from "./openableSqlite.ts";
import {
  StoreUnwritableError,
  type UnwritableCode,
  unwritableErrorSchema,
  unwritablePathSchema,
} from "dalbo-store-interface";
import type { SqliteFile } from "./sqliteStore.ts";

/**
 * The one way dalbo opens a SQLite file (slice-033, Design 1): no other file in `src/` makes a
 * `DatabaseSync`, or may import `node:sqlite` (the lint rule). Its wait for another's lock is always
 * said, and is there from the first statement on: set by a pragma after another statement, as it was,
 * that statement never waited, and two commands at once crashed.
 */

/** A SQLite file, open. Named here, so no other file needs `node:sqlite` for its type. */
export type SqliteConnection = DatabaseSync;

/** Whether a path can be written, or the computer's code for why not, asked once: asked first whether it's there, it could go in between. */
export type Asking = (path: FilePath) => "yes" | "not there" | UnwritableCode;

const askingNode: Asking = (path) => {
  try {
    accessSync(path, constants.W_OK);
    return "yes";
  } catch (error) {
    // Anything else, a folder's name that's a file's, say, is SQLite's to refuse.
    return unwritableErrorSchema.safeParse(error).data?.code ?? "not there";
  }
};

/** The file a store's file leads to, where it's a link: SQLite keeps its `-wal` and `-shm` beside that one. */
const followed = (path: FilePath): FilePath => {
  try {
    return lstatSync(path).isSymbolicLink() ? filePathSchema.parse(realpathSync(path)) : path;
  } catch {
    // Not there yet, or its link leads nowhere: SQLite's to make, or to refuse.
    return path;
  }
};

/**
 * Throws `StoreUnwritableError`, SQLite not started, unless the file, its `-wal` and its `-shm` can be
 * written, or aren't there: SQLite takes the last two away as the last command closes. With either
 * gone it has to make one, so the folder is asked too. Asked before, since SQLite writes beside a file
 * even to read it: opened read only, it left a `-shm` read only too, and every command after crashed,
 * the file made writable again or not.
 */
export const checkWritable = (file: OpenableSqlite, asking: Asking = askingNode): void => {
  if (file === ":memory:") return;
  const named = typeof file === "string" ? file : fileURLToPath(new URL(file.href));
  const path = followed(filePathSchema.parse(named));
  const checked = (each: FilePath): ReturnType<Asking> => {
    const said = asking(each);
    if (said === "yes" || said === "not there") return said;
    throw new StoreUnwritableError("sqlite", unwritablePathSchema.parse(each), said);
  };
  checked(path);
  const beside = [
    checked(filePathSchema.parse(`${path}-wal`)),
    checked(filePathSchema.parse(`${path}-shm`)),
  ];
  if (beside.includes("not there")) checked(filePathSchema.parse(dirname(path)));
};

/**
 * The file opened, waiting `waitMs` for another's lock from its first statement on; first asked whether
 * it can be written, `StoreUnwritableError` if not, for a read too (slice-031a). A URL is given as a new one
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

/** The store's folder, which SQLite's file is in. */
export const folderOf = (file: SqliteFile): StoreFolder => storeFolderSchema.parse(dirname(file));

/** A wait for SQLite's lock by one that couldn't look who had it. */
export const unseenWait = (waitedMs: DurationMs): WaitSeen => ({
  lock: "sqlite",
  waitedMs,
  seen: [],
});

/** SQLite's lock on `file` not had in `waitMs`, as dalbo says it, by one that couldn't look who had it (`namedOnce`). */
export const sqliteLocked = (
  file: SqliteFile,
  waitMs: LockWaitMs,
  waitedMs: DurationMs,
): StoreLocked => new StoreLocked(folderOf(file), waitMs, unseenWait(waitedMs));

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
    const refused = () => {
      const waitedMs = msSince(clock, from);
      times.waited(unseenWait(waitedMs));
      times.refused("sqlite");
      return sqliteLocked(file, waitMs, waitedMs);
    };
    throw isBusy(thrown) ? refused() : sqliteReason(thrown);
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
  times.waited(unseenWait(msSince(clock, from)));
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

/** All of a file's pages in one step: in more, another's write between two begins the copy again, and one that's written often enough never ends (sqlite.org/backup.html). */
const IN_ONE_STEP = 2 ** 31 - 1;

/** A database that isn't dalbo's own store, copied by SQLite's `backup()` as of one moment, whoever is writing it. */
export const backedUpInOneStep = async (
  from: FilePath,
  to: FilePath,
  waitMs: LockWaitMs,
): Promise<void> => {
  using source = new DatabaseSync(from, { readOnly: true, timeout: waitMs });
  await backup(source, to, { rate: IN_ONE_STEP });
};
