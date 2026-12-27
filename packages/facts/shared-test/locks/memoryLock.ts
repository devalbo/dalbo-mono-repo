import { type LockWait, lockWaitMsSchema } from "../../src/stores/lockWait.ts";
import type { LockPort } from "../../src/stores/lockHeld.ts";
import type { FolderLock } from "#src/basics/lockTiming.ts";
import type { AlarmClock } from "../../src/basics/clock.ts";
import type { StoreFolder } from "../../src/stores/storeWhere.ts";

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

/** A lock in memory, the folder's or the pages'. */
export const memoryLockOf = (of: FolderLock): MemoryLock => {
  const held = new Set<StoreFolder>();
  let tries = 0;
  return {
    port: {
      of,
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

/** The folder's. */
export const memoryLock = (): MemoryLock => memoryLockOf("folder");

export interface SteppedClock extends AlarmClock {
  /** Each wait asked, in ms. */
  readonly slept: readonly number[];
}

/** A clock from `start`, moved only by its own `sleep`, which runs each `later` come due; `onSleep` at each, as time passing. */
export const steppedClock = (start = 0, onSleep?: () => void): SteppedClock => {
  let now = start;
  const slept: number[] = [];
  const due = new Map<() => void, number>();
  return {
    now: () => now,
    sleep: (ms) => {
      now += ms;
      slept.push(ms);
      onSleep?.();
      for (const [run, at] of due) {
        if (at <= now && due.delete(run)) run();
      }
      return Promise.resolve();
    },
    later: (run, ms) => {
      due.set(run, now + ms);
      return () => {
        due.delete(run);
      };
    },
    slept,
  };
};

/** A wait of `ms` for a lock, for a test that's to be refused by one. */
export const waitOf = (ms: number): LockWait => ({ ms: () => lockWaitMsSchema.parse(ms) });
