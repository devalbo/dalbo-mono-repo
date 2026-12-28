import { join } from "node:path";
import { type LockTiming, namedOnce, STORE_FILES } from "dalbo-facts";
import { evoluFolderSchema } from "dalbo-store-evolu";
import { sqliteFileSchema } from "dalbo-store-sqlite";
import type { Facts } from "#src/adapters/ports.ts";
import { backUp } from "#src/facts/layout/backup.ts";
import { bringUpIn } from "#src/facts/layout/bringUp.ts";
import { fillingSqlite, makeStore } from "#src/facts/layout/make.ts";
import { readOldEvolu, readOldSqlite } from "#src/facts/migrating/readOld.ts";
import type { FactsTimed } from "#src/recording/usage/lockTimings.contract.ts";

/** What makes, fills, copies, brings up or reads an older store: each waits where nothing can look meanwhile, so who has the lock is looked at once, as it's refused (slice-033d1). */
export const takersOver = (
  given: FactsTimed,
  timing: LockTiming,
): Pick<Facts, "make" | "fillSqlite" | "backUp" | "bringUp" | "readOld"> => {
  const { lockWait } = given;
  return {
    make: (folder, store, author) =>
      namedOnce(timing, () => makeStore(folder, store, author, given)),
    fillSqlite: (folder) => namedOnce(timing, () => fillingSqlite(folder, lockWait, timing)),
    backUp: (folder, of, now) => namedOnce(timing, () => backUp(folder, of, now, lockWait, timing)),
    bringUp: (folder, store, by) => namedOnce(timing, () => bringUpIn(folder, store, by, given)),
    readOld: (folder, store) => {
      if (store === "evolu")
        return readOldEvolu(evoluFolderSchema.parse(join(folder, STORE_FILES.evolu)));
      const file = sqliteFileSchema.parse(join(folder, STORE_FILES.sqlite));
      return namedOnce(timing, () => readOldSqlite(file, lockWait, timing));
    },
  };
};
