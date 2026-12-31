import { FACTS, DEFAULT_LISTS } from "dalbo-facts";
import {
  type FreshStorage,
  memoryLock,
  memoryLockOf,
  NODE_TIMING,
  otherHere,
  type SharedStorage,
} from "dalbo-facts/shared-test";
import {
  JSON_ROOT,
  type JsonStorage,
  LOCK_FOLDER,
  stillThisDalbos,
} from "#shared-test/jsonStores.ts";
import { type MemoryFileOps, memoryFileOps } from "#shared-test/memoryFileOps.ts";
import { openJsonStore } from "#src/jsonStore.ts";
import { madeUp } from "./madeUp.ts";

/**
 * The JSON store's storage for the shared test, opened by its own maker (slice-031b): files in memory and one lock for
 * every store on them, waited for by Node's clock, since the other store's wait is to last as long as the test holds it.
 */
export const freshStorage: FreshStorage = () => {
  const files: MemoryFileOps["files"] = new Map();
  const lock = memoryLock();
  const pagesLock = memoryLockOf("pages");
  const refusing: JsonStorage["refusing"] = new Set();
  const given = madeUp();
  const open: SharedStorage["open"] = (author, lockWait) => {
    const { ops } = memoryFileOps(files, refusing);
    const ports = {
      ops,
      lock: lock.port,
      pagesLock: pagesLock.port,
      timing: NODE_TIMING,
      lockWait,
      said: () => {},
      featureFlags: given.flags(ops, { root: JSON_ROOT, lockFolder: LOCK_FOLDER }, () => {}),
      pages: given.pages,
      leftWords: given.leftWords,
      stillCurrent: stillThisDalbos,
    };
    return openJsonStore(
      FACTS,
      { root: JSON_ROOT, lockFolder: LOCK_FOLDER },
      ports,
      author,
      null,
      DEFAULT_LISTS,
    );
  };
  const other = otherHere(open);
  return Promise.resolve({
    open,
    other,
    otherApart: other,
    refusing: (type) => {
      refusing.add(type);
      return Promise.resolve(() => {
        refusing.delete(type);
        return Promise.resolve();
      });
    },
  });
};
