import type { AlarmClock } from "../../facts/evolu/waitFor.ts";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import type { LockPort } from "../../facts/json/lockHeld.ts";
import { NEVER } from "../../facts/lockWait.ts";
import { lockFileSchema } from "../../facts/openableSqlite.ts";
import { isBusy, openedSqlite } from "../../facts/sqliteFile.ts";
import { STORE_FILES } from "../../facts/storeWhere.ts";

/**
 * dalbo's one writer's lock on a store folder, on Node (slice-003a2c, Design 1; moved here by
 * slice-003a3, chosen 10): `BEGIN EXCLUSIVE` on `dalbo-store.lock`, an empty SQLite file. SQLite
 * lets it go when the process ends, killed or not, so a lock is never left behind. Nothing else may
 * open that file, or write to it: it holds no data, only the lock (cl-rp1's H).
 */

/**
 * One try, never a wait inside SQLite (`NEVER`): SQLite's own wait blocks the whole process,
 * so a holder in the same process could never finish. The wait is `holdLock`'s, by its clock.
 */
export const nodeLock: LockPort = {
  tryTake: (folder) => {
    const file = lockFileSchema.parse(join(folder, STORE_FILES.lock));
    const lock = openedSqlite(file, { waitMs: NEVER, readOnly: false });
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
export const nodeClock: AlarmClock = {
  now: () => performance.now(),
  sleep: async (ms) => {
    await sleep(ms);
  },
  later: (run, ms) => {
    const timer = setTimeout(run, ms);
    return () => {
      clearTimeout(timer);
    };
  },
};
