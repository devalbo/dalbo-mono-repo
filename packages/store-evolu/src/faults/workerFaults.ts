import {
  type CreateSqliteDriver,
  defectToError,
  type ReportDefect,
  type Name,
  reportDefectAfterMicrotask,
} from "@evolu/common";
import { evoluWhy, type SqliteCode, sqliteNumberOf, type Thrown } from "./faultRead.ts";

/**
 * What Evolu's database worker fails of (slice-033d, Design 3). A file it can't open stops the worker, and its whole platform
 * with it: no call waiting on it is ever answered, and Evolu tells only what it was given to report by. So each open database
 * listens here, and its calls end with what's told. With none listening, it's thrown outside any call, as Evolu does it.
 */

/** Told of the worker's end: the database it couldn't open, by Evolu's name for it, null where it's not known. */
export class WorkerStoppedError extends Error {
  readonly database: Name | null;
  readonly errcode: SqliteCode | null;

  constructor(database: Name | null, thrown: Thrown) {
    super(evoluWhy(thrown), { cause: thrown });
    this.name = "WorkerStoppedError";
    this.database = database;
    this.errcode = sqliteNumberOf(thrown);
  }
}

const LISTENING = new Set<(stopped: WorkerStoppedError) => void>();
/** Which database each error was of, by the error itself: one stop is never taken for another. */
const NOT_OPENED = new WeakMap<Error, Name>();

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

/** Every open database told of what was thrown, or, with none, it's thrown outside any call. */
const tell = (thrown: Error): void => {
  if (LISTENING.size === 0) {
    reportDefectAfterMicrotask(thrown);
    return;
  }
  const stopped = new WorkerStoppedError(NOT_OPENED.get(thrown) ?? null, thrown);
  for (const told of LISTENING) told(stopped);
};

/** Given to Evolu to report by. It reports before the open it's of has failed, so it's told once that has: then which is known. */
export const workerStopped: ReportDefect = (defect) => {
  const thrown = defectToError(defect);
  setTimeout(() => {
    tell(thrown);
  }, 0);
};

/** Rejects once a worker has stopped, and never resolves; `Symbol.dispose` listens no more. */
export interface WorkerWatch extends Disposable {
  readonly stopped: Promise<never>;
  /** The same, for what only waits: resolved, as done, and never rejected. */
  readonly over: Promise<"done">;
}

export const watchingWorkers = (): WorkerWatch => {
  const { promise, reject } = Promise.withResolvers<never>();
  // Caught here too, so with no call under way it isn't thrown outside any: the next call is told.
  const over = promise.catch((): "done" => "done");
  LISTENING.add(reject);
  return {
    stopped: promise,
    over,
    [Symbol.dispose]: () => {
      LISTENING.delete(reject);
    },
  };
};
