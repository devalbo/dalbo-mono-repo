import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { StoreLocked } from "./json/storeLocked.ts";
import type { HoldingSqliteTimed, LockTiming } from "../recording/usage/lockTimings.contract.ts";
import { type LockWaitMs, msSince } from "./lockWait.ts";
import type { IsBusy, OpenedSqlite } from "./storeHolding.contract.ts";
import type { SqliteFile } from "./sqliteStore.ts";
import { storeFolderSchema } from "./storeWhere.ts";

/**
 * The one way dalbo opens a SQLite file (slice-033, Design 1): no other file in `src/` makes a
 * `DatabaseSync`, or may import `node:sqlite` (the lint rule). Its wait for another's lock is always
 * said, and is there from the first statement on: set by a pragma after another statement, as it was,
 * that statement never waited, and two commands at once crashed.
 */

/** A SQLite file, open. Named here, so no other file needs `node:sqlite` for its type. */
export type SqliteConnection = DatabaseSync;

/**
 * The file opened, waiting `waitMs` for another's lock from its first statement on. A URL is given as
 * a new one of the same words, its query with it: a branded one is read only, which Node's type isn't.
 */
export const openedSqlite: OpenedSqlite = (file, { waitMs, readOnly }) =>
  new DatabaseSync(typeof file === "string" ? file : new URL(file.href), {
    timeout: waitMs,
    readOnly,
  });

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

/** SQLite's lock on `file` not had in `waitMs`, as dalbo says it. */
export const sqliteLocked = (file: SqliteFile, waitMs: LockWaitMs): StoreLocked =>
  new StoreLocked(storeFolderSchema.parse(dirname(file)), waitMs, "sqlite");

/**
 * `run`, SQLite's busy thrown as `StoreLocked`: round whatever can wait for another's lock. A `run`
 * that gives a promise doesn't compile: its error would come after this had returned. Ended busy, its
 * wait and the refusal are told; any other way, nothing is (slice-033a).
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
    if (!isBusy(thrown)) throw thrown;
    times.waited("sqlite", msSince(clock, from));
    times.refused("sqlite");
    throw sqliteLocked(file, waitMs);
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
