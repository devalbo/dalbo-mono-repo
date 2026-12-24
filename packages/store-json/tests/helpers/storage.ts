import { FACTS } from "dalbo-facts";
import {
  type FreshStorage,
  memoryLock,
  NODE_TIMING,
  otherHere,
  type SharedStorage,
} from "dalbo-facts/shared-test";
import { JSON_ROOT, LOCK_FOLDER, STILL_CURRENT } from "../../shared-test/jsonStores.ts";
import { memoryFileOps } from "../../shared-test/memoryFileOps.ts";
import type { JsonPath } from "../../src/fileOps.ts";
import { openJsonStore } from "../../src/jsonStore.ts";
import { madeUp } from "./madeUp.ts";

/**
 * The JSON store's storage for the shared test, opened by its own maker (slice-031b): files in memory and one lock for
 * every store on them, waited for by Node's clock, since the other store's wait is to last as long as the test holds it.
 */
export const freshStorage: FreshStorage = () => {
  const files = new Map<JsonPath, string>();
  const lock = memoryLock();
  const refusing = new Set<string>();
  const given = madeUp();
  const open: SharedStorage["open"] = (author, lockWait) => {
    const { ops } = memoryFileOps(files, refusing);
    const ports = {
      ops,
      lock: lock.port,
      timing: NODE_TIMING,
      lockWait,
      said: () => {},
      featureFlags: given.flags(ops, { root: JSON_ROOT, lockFolder: LOCK_FOLDER }, () => {}),
      pages: given.pages,
      stillCurrent: STILL_CURRENT,
    };
    return openJsonStore(FACTS, { root: JSON_ROOT, lockFolder: LOCK_FOLDER }, ports, author, null);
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
