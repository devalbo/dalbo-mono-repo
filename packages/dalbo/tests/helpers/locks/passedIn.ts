import { nodeLock } from "../../../src/facts/sqlite/nodeLock.ts";
import {
  holdLock,
  lockedOver,
  type LockWait,
  type StoreFolder,
  type LockTiming,
} from "dalbo-facts";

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
