import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { DatabaseSync } from "node:sqlite";
import type { StoreFolder } from "../storeWhere.ts";
import { STORE_FILES } from "../storeWhere.ts";

/**
 * dalbo's one writer's lock on a store folder (slice-003a2c, Design 1; implementation, choice 2):
 * `BEGIN EXCLUSIVE` on `dalbo-store.lock`, an empty SQLite file, held while `body` runs. SQLite
 * lets it go when the process ends, killed or not, so a lock is never left behind. Nothing else
 * may open that file, or write to it: it holds no data, only the lock (cl-rp1's H). `init`,
 * `facts copy` and `facts migrate` take it now; backlog item 43's writes take it later, here.
 */

/** The lock wasn't had in `waitMs`: another dalbo holds it. */
export class StoreLocked extends Error {
  readonly folder: StoreFolder;
  readonly waitMs: number;

  constructor(folder: StoreFolder, waitMs: number) {
    super(
      `another dalbo holds ${join(folder, STORE_FILES.lock)}, still after ${String(waitMs)} ms`,
    );
    this.folder = folder;
    this.waitMs = waitMs;
  }
}

/** SQLite's busy: the lock is another's. */
const BUSY = 5;

const isBusy = (error: unknown): boolean =>
  error instanceof Error && "errcode" in error && error.errcode === BUSY;

/**
 * Tried without waiting inside SQLite (a timeout of 0), and again every 20 ms from here: SQLite's
 * own wait blocks the whole process, so a holder in the same process could never finish.
 */
const taken = async (folder: StoreFolder, waitMs: number): Promise<DatabaseSync> => {
  const lock = new DatabaseSync(join(folder, STORE_FILES.lock), { timeout: 0 });
  const until = Date.now() + waitMs;
  for (;;) {
    try {
      lock.exec("BEGIN EXCLUSIVE");
      return lock;
    } catch (error) {
      if (!isBusy(error) || Date.now() >= until) {
        lock.close();
        throw isBusy(error) ? new StoreLocked(folder, waitMs) : error;
      }
    }
    await sleep(20);
  }
};

/** Runs `body` holding the folder's lock, and lets it go after, however `body` ends. */
export const holdingLock = async <R>(
  folder: StoreFolder,
  body: () => Promise<R>,
  waitMs = 10_000,
): Promise<R> => {
  const lock = await taken(folder, waitMs);
  try {
    return await body();
  } finally {
    lock.exec("ROLLBACK");
    lock.close();
  }
};
