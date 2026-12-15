import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { DatabaseSync } from "node:sqlite";
import type { Clock, LockPort } from "../../facts/json/lockHeld.ts";
import { STORE_FILES } from "../../facts/storeWhere.ts";

/**
 * dalbo's one writer's lock on a store folder, on Node (slice-003a2c, Design 1; moved here by
 * slice-003a3, chosen 10): `BEGIN EXCLUSIVE` on `dalbo-store.lock`, an empty SQLite file. SQLite
 * lets it go when the process ends, killed or not, so a lock is never left behind. Nothing else may
 * open that file, or write to it: it holds no data, only the lock (cl-rp1's H).
 */

/** SQLite's busy: the lock is another's. */
const BUSY = 5;

const isBusy = (error: unknown): boolean =>
  error instanceof Error && "errcode" in error && error.errcode === BUSY;

/**
 * One try, never a wait inside SQLite (a timeout of 0): SQLite's own wait blocks the whole process,
 * so a holder in the same process could never finish. The wait is `holdLock`'s, by its clock.
 */
export const nodeLock: LockPort = {
  tryTake: (folder) => {
    const lock = new DatabaseSync(join(folder, STORE_FILES.lock), { timeout: 0 });
    try {
      lock.exec("BEGIN EXCLUSIVE");
    } catch (error) {
      lock.close();
      if (isBusy(error)) return Promise.resolve(null);
      throw error;
    }
    return Promise.resolve(() => {
      lock.exec("ROLLBACK");
      lock.close();
      return Promise.resolve();
    });
  },
};

/** Node's time and its wait. */
export const nodeClock: Clock = {
  now: () => Date.now(),
  sleep: async (ms) => {
    await sleep(ms);
  },
};
