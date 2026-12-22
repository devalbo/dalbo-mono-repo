import { nodeLock } from "../../../src/adapters/node/lock.ts";
import { holdLock, lockedOver } from "../../../src/facts/json/lockHeld.ts";
import type { LockWait } from "../../../src/facts/lockWait.ts";
import type { StoreFolder } from "../../../src/facts/storeWhere.ts";
import type { LockTiming } from "../../../src/recording/usage/lockTimings.contract.ts";

/** `body` under one hold of `folder`'s lock, passed to a store opened under it, and by that to what it runs in turn. */
export const passedIn = (
  folder: StoreFolder,
  timing: LockTiming,
  body: () => void,
  lockWait: LockWait,
): Promise<void> =>
  holdLock(
    nodeLock,
    timing,
    folder,
    (held) => {
      const store = lockedOver({ folder, held, lock: nodeLock, timing, lockWait });
      return store.exclusive(() => store.locking(() => Promise.resolve().then(body)));
    },
    lockWait,
  );
