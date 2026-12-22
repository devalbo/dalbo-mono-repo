import { type LockWait, lockWaitMsSchema } from "../../src/facts/lockWait.ts";
import type { Clock, LockPort } from "../../src/facts/json/lockHeld.ts";
import type { StoreFolder } from "../../src/facts/storeWhere.ts";

/**
 * The lock and the clock in memory (slice-003a3, Design 11): a lock that's held or not, by folder,
 * and a clock whose `sleep` moves `now` at once, so a wait is a unit test that takes no time.
 */

export interface MemoryLock {
  readonly port: LockPort;
  /** The folders whose lock is held now. */
  readonly held: ReadonlySet<StoreFolder>;
  /** How many times a take was tried. */
  readonly tries: () => number;
}

export const memoryLock = (): MemoryLock => {
  const held = new Set<StoreFolder>();
  let tries = 0;
  return {
    port: {
      tryTake: (folder) => {
        tries += 1;
        if (held.has(folder)) return Promise.resolve(null);
        held.add(folder);
        return Promise.resolve(() => {
          held.delete(folder);
          return Promise.resolve();
        });
      },
    },
    held,
    tries: () => tries,
  };
};

export interface SteppedClock extends Clock {
  /** Each wait asked, in ms. */
  readonly slept: readonly number[];
}

/** A clock from `start`, moved only by its own `sleep`; `onSleep` runs at each, as time passing. */
export const steppedClock = (start = 0, onSleep?: () => void): SteppedClock => {
  let now = start;
  const slept: number[] = [];
  return {
    now: () => now,
    sleep: (ms) => {
      now += ms;
      slept.push(ms);
      onSleep?.();
      return Promise.resolve();
    },
    slept,
  };
};

/** A wait of `ms` for a lock, for a test that's to be refused by one. */
export const waitOf = (ms: number): LockWait => ({ ms: () => lockWaitMsSchema.parse(ms) });
