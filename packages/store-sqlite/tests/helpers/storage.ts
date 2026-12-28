import { join } from "node:path";
import { type FilePath, filePathSchema, TEN_SECONDS } from "dalbo-facts";
import {
  type FreshStorage,
  NODE_TIMING,
  otherRunning,
  type SharedStorage,
} from "dalbo-facts/shared-test";
import { tempFolder } from "dalbo-vitest-preset";
import { refusingIn } from "../../shared-test/sqliteFaults.ts";
import { sqliteIn } from "../../shared-test/sqliteIn.ts";
import { DALBO_SQLITE, makeSqliteStore, openSqliteStore } from "../../src/sqliteStore.ts";

/** A SQLite store's storage for the shared test, opened by its own maker (slice-031b). */

/** The store in `folder`, opened: what the test and the other dalbo beside it both do. */
const openIn =
  (folder: FilePath): SharedStorage["open"] =>
  (author, lockWait) =>
    Promise.resolve(openSqliteStore(DALBO_SQLITE, sqliteIn(folder), author, lockWait, NODE_TIMING));

/** Made in a folder of its own, the other dalbo a process of its own: SQLite's wait stops who waits. */
const freshStorage: FreshStorage = () => {
  const folder = filePathSchema.parse(tempFolder("dalbo-sqlite-"));
  makeSqliteStore(DALBO_SQLITE, sqliteIn(folder), TEN_SECONDS, NODE_TIMING);
  const main = filePathSchema.parse(join(import.meta.dirname, "otherDalbo.ts"));
  const other = otherRunning(main, folder);
  return Promise.resolve({
    open: openIn(folder),
    other,
    otherApart: other,
    refusing: (type) => {
      const lift = refusingIn(sqliteIn(folder), type);
      return Promise.resolve(() => {
        lift();
        return Promise.resolve();
      });
    },
  });
};

export { openIn, freshStorage };
