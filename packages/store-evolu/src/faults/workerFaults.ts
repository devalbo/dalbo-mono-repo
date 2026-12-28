import {
  type CreateSqliteDriver,
  defectToError,
  type Name,
  type ReportDefect,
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
const NOT_OPENED = new Set<Name>();

/** `driver`, noting the database it couldn't open. */
export const notingDriver =
  (driver: CreateSqliteDriver): CreateSqliteDriver =>
  (name, options) =>
  async (run) => {
    try {
      return await driver(name, options)(run);
    } catch (error) {
      NOT_OPENED.add(name);
      throw error;
    }
  };

/** Given to Evolu to report by. */
export const workerStopped: ReportDefect = (defect) => {
  const [database = null] = NOT_OPENED;
  NOT_OPENED.clear();
  if (LISTENING.size === 0) {
    reportDefectAfterMicrotask(defect);
    return;
  }
  const stopped = new WorkerStoppedError(database, defectToError(defect));
  for (const told of LISTENING) told(stopped);
};

/** Rejects once a worker has stopped, and never resolves; `Symbol.dispose` listens no more. */
export interface WorkerWatch extends Disposable {
  readonly stopped: Promise<never>;
}

export const watchingWorkers = (): WorkerWatch => {
  const { promise, reject } = Promise.withResolvers<never>();
  // It's for the calls that race it: with none under way, it's told to the next.
  promise.catch(() => null);
  LISTENING.add(reject);
  return {
    stopped: promise,
    [Symbol.dispose]: () => {
      LISTENING.delete(reject);
    },
  };
};
