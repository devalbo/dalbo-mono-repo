import {
  type CreateSqliteDriver,
  defectToError,
  type ReportDefect,
  type Name,
  reportDefectAfterMicrotask,
} from "@evolu/common";
import type { FilePath } from "dalbo-facts";
import { evoluWhy, type SqliteNumber, sqliteNumberOf, type Thrown } from "./faultRead.ts";

/**
 * What Evolu's database worker fails of (slice-033d, Design 3). A file it can't open stops the worker, and its whole platform
 * with it: no call waiting on it is ever answered, and Evolu tells only what it was given to report by. So each open store
 * listens here for its own database's, and its calls end with what's told. With none listening for that one, it's thrown outside any call, as Evolu does it.
 */

/** Told of the worker's end: the database it couldn't open, by Evolu's name for it, null where it's not known. */
export class WorkerStoppedError extends Error {
  readonly database: Name | null;
  readonly errcode: SqliteNumber | null;

  constructor(database: Name | null, thrown: Thrown) {
    super(evoluWhy(thrown), { cause: thrown });
    this.name = "WorkerStoppedError";
    this.database = database;
    this.errcode = sqliteNumberOf(thrown);
  }
}

type Told = (stopped: WorkerStoppedError) => void;
/** Each open store, with the database it's of (`databaseOf`): another's stop is never told it (slice-033d2, Design 5). */
const LISTENING = new Map<Told, FilePath>();
/** Which database each error was of, by the error itself: one stop is never taken for another. */
const NOT_OPENED = new WeakMap<Error, Name>();
/** Each database whose stores have been told that its file can't be opened. */
const TOLD_OF = new Set<FilePath>();

/** `driver`, noting the database it couldn't open; what it throws goes on as it was. */
export const notingDriver =
  (driver: CreateSqliteDriver): CreateSqliteDriver =>
  (name, options) =>
  (run) => {
    const open = async () => {
      const driven = await driver(name, options)(run);
      return driven;
    };
    const opened = open();
    opened.catch((error: Thrown) => {
      NOT_OPENED.set(defectToError(error), name);
    });
    return opened;
  };

/**
 * Every open store of the database `whose` told of what was thrown, or, with none, it's thrown outside any call. But that its file can't
 * be opened is let go once any of its stores was told: one opened between the stop and the telling has a new platform, which stops of
 * the same file once all of them may have closed, and would end a process that has refused its command already (slice-033d2).
 */
const tell = (whose: FilePath, thrown: Error): void => {
  const its = [...LISTENING].filter(([, of]) => of === whose);
  const notOpened = NOT_OPENED.get(thrown) ?? null;
  if (its.length === 0) {
    if (notOpened === null || !TOLD_OF.has(whose)) reportDefectAfterMicrotask(thrown);
    return;
  }
  if (notOpened !== null) TOLD_OF.add(whose);
  const stopped = new WorkerStoppedError(notOpened, thrown);
  for (const [told] of its) told(stopped);
};

/**
 * Given to Evolu to report by, by the platform of the database `whose`: `ended`, where it's given, is called, and that database's stores told, once.
 * Whatever a stopped platform reports after is let go, since its database may have a new one by then, with stores that are well
 * (slice-033d2, Design 5). Evolu reports before the open it's of has failed, so it's told once that has: then which is known.
 */
export const workerStopped = (whose: FilePath, ended?: () => void): ReportDefect => {
  const going = new Set([whose]);
  return (defect) => {
    if (!going.delete(whose)) return;
    ended?.();
    const thrown = defectToError(defect);
    setTimeout(() => {
      tell(whose, thrown);
    }, 0);
  };
};

/** Rejects once a worker has stopped, and never resolves; `Symbol.dispose` listens no more. */
export interface WorkerWatch extends Disposable {
  readonly stopped: Promise<never>;
  /** The same, for what only waits: resolved, as done, and never rejected. */
  readonly over: Promise<"done">;
}

/** Listening, for the database `whose`. */
export const watchingWorkers = (whose: FilePath): WorkerWatch => {
  const { promise, reject } = Promise.withResolvers<never>();
  // Caught here too, so with no call under way it isn't thrown outside any: the next call is told.
  const over = promise.catch((): "done" => "done");
  LISTENING.set(reject, whose);
  return {
    stopped: promise,
    over,
    [Symbol.dispose]: () => {
      LISTENING.delete(reject);
    },
  };
};
