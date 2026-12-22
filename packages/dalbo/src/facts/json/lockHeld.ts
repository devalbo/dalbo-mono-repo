import type { StoreFolder } from "../storeWhere.ts";
import type { LockWaitMs } from "../lockWait.ts";
import type { HoldLock } from "../storeHolding.contract.ts";
import { StoreLocked } from "./storeLocked.ts";

/**
 * The store folder's lock, its core (slice-003a3, Design 11 and chosen 2): taken through a port
 * that tries once and never waits, its wait timed by a clock, so `STORE_LOCKED` past the wait is a
 * unit test with a stepped clock. Node's port is SQLite's `BEGIN EXCLUSIVE` on `dalbo-store.lock`
 * (`adapters/node/lock.ts`).
 */

/** Takes the lock if it's free: its release, or null when another holds it. */
export interface LockPort {
  readonly tryTake: (folder: StoreFolder) => Promise<(() => Promise<void>) | null>;
}

/** The time, and a wait, from the context: Node's, or a test's stepped one. */
export interface Clock {
  readonly now: () => number;
  readonly sleep: (ms: number) => Promise<void>;
}

/**
 * The lock, held: passed down to what runs under it, never counted (chosen 2), so a write given it
 * never takes the lock again and nothing else in the process can. Its type is exported, its class
 * isn't: only `holdLock` makes one.
 */
class LockHold {
  readonly #folder: StoreFolder;

  constructor(folder: StoreFolder) {
    this.#folder = folder;
  }

  /** The folder whose lock is held. */
  get folder(): StoreFolder {
    return this.#folder;
  }
}
export type { LockHold };

/** How often a held lock is tried again. */
const RETRY_MS = 20;

/** The lock taken, tried again every 20 ms until `waitMs` is out; then `StoreLocked`. */
const taken = async (
  port: LockPort,
  clock: Clock,
  folder: StoreFolder,
  waitMs: LockWaitMs,
): Promise<() => Promise<void>> => {
  const until = clock.now() + waitMs;
  for (;;) {
    const release = await port.tryTake(folder);
    if (release !== null) return release;
    if (clock.now() >= until) throw new StoreLocked(folder, waitMs, "folder");
    await clock.sleep(RETRY_MS);
  }
};

/**
 * Runs `body` holding `folder`'s lock, given the hold, and lets it go after, however `body` ends.
 * A take while this process holds it waits like any other, and is refused past the wait: a path
 * that forgets its hold fails loudly, and never deadlocks unseen (chosen 2).
 */
export const holdLock: HoldLock = async (port, clock, folder, body, lockWait) => {
  const release = await taken(port, clock, folder, lockWait.ms());
  try {
    return await body(new LockHold(folder));
  } finally {
    await release();
  }
};
