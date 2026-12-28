import { join } from "node:path";
import { type LockPort, STORE_FILES } from "dalbo-facts";
import { lockFileSchema } from "./openableSqlite.ts";
import { isBusy } from "./reason.ts";
import { openedLock } from "./sqliteFile.ts";

/**
 * dalbo's one writer's lock on a store folder, on Node (slice-003a2c, Design 1; moved here by
 * slice-003a3, chosen 10): `BEGIN EXCLUSIVE` on `dalbo-store.lock`, an empty SQLite file. SQLite
 * lets it go when the process ends, killed or not, so a lock is never left behind. Nothing else may
 * open that file, or write to it: it holds no data, only the lock (cl-rp1's H).
 */

type LockName = (typeof STORE_FILES)["lock" | "pagesLock"];

/**
 * One try, never a wait inside SQLite (`openedLock`): SQLite's own wait blocks the whole process,
 * so a holder in the same process could never finish. The wait is `holdLock`'s, by its clock.
 */
const lockOn = (name: LockName): LockPort["tryTake"] => {
  return (folder) => {
    const file = lockFileSchema.parse(join(folder, name));
    const lock = openedLock(file);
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
  };
};

export const nodeLock: LockPort = { of: "folder", tryTake: lockOn(STORE_FILES.lock) };
/** The JSON store's pages' lock, beside it and had in the same way (slice-033c, Design 13a). */
export const nodePagesLock: LockPort = { of: "pages", tryTake: lockOn(STORE_FILES.pagesLock) };
