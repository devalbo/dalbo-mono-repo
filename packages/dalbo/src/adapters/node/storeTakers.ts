import { join } from "node:path";
import { type LockTiming, namedOnce, STORE_FILES } from "dalbo-facts";
import { evoluFolderSchema } from "dalbo-store-evolu";
import type { Facts } from "#src/adapters/ports.ts";
import { backUp } from "#src/facts/layout/backup.ts";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import { fillingSqlite, type Making, makeStore } from "#src/facts/layout/make.ts";
import { stoppedBackupIn } from "#src/facts/migrating/stoppedBackup.ts";
import { readOldEvolu, readOldSqlite } from "#src/facts/migrating/readOld.ts";

/** What makes, fills, copies, brings up or reads an older store: each waits where nothing can look meanwhile, so who has the lock is looked at once, as it's refused (slice-033d1). */
export const takersOver = (
  given: Making,
  timing: LockTiming,
): Pick<
  Facts,
  "make" | "fillSqlite" | "backUp" | "stoppedBackup" | "bringUp" | "readOld" | "rewriteFiles"
> => {
  const { sqliteIn, rewriteFiles } = given;
  return {
    make: (folder, store, author) =>
      namedOnce(timing, () => makeStore(folder, store, author, given)),
    fillSqlite: (folder, runner) =>
      namedOnce(timing, () => fillingSqlite(folder, runner, sqliteIn)),
    backUp: (folder, of, now) => namedOnce(timing, () => backUp(folder, of, now, sqliteIn)),
    stoppedBackup: (folder, stopped) =>
      namedOnce(timing, () => stoppedBackupIn(folder, stopped, sqliteIn)),
    bringUp: (folder, store, how) => namedOnce(timing, () => bringUpIn(folder, store, how, given)),
    rewriteFiles,
    readOld: (folder, store) => {
      if (store === "evolu")
        return readOldEvolu(evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)));
      return namedOnce(timing, () => readOldSqlite(folder, sqliteIn));
    },
  };
};
