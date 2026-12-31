import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { Counter, type Times } from "./counter.ts";
import { type LockWait, lockWaitMsSchema } from "#src/stores/lockWait.ts";
import type { LockPort } from "#src/stores/lockHeld.ts";
import type { FolderLock } from "#src/basics/lockTiming.ts";
import type { AlarmClock } from "#src/basics/clock.ts";
import type { StoreFolder } from "#src/stores/storeWhere.ts";

/**
 * The lock and the clock in memory (slice-003a3, Design 11): a lock that's held or not, by folder,
 * and a clock whose `sleep` moves `now` at once, so a wait is a unit test that takes no time.
 */

const msSchema = counted("a time or a wait by a clock that's stepped, in ms", z.number());
type Ms = Inferred<typeof msSchema>;

export interface MemoryLock {
  readonly port: LockPort;
  /** The folders whose lock is held now. */
  readonly held: ReadonlySet<StoreFolder>;
  /** How many times a take was tried. */
  readonly tries: () => Times;
}

/** A lock in memory, the folder's or the pages'. */
export const memoryLockOf = (of: FolderLock): MemoryLock => {
  const held = new Set<StoreFolder>();
  const tries = new Counter();
  return {
    port: {
      of,
      tryTake: (folder) => {
        tries.next();
        if (held.has(folder)) return Promise.resolve(null);
        held.add(folder);
        return Promise.resolve(() => {
          held.delete(folder);
          return Promise.resolve();
        });
      },
    },
    held,
    tries: () => tries.times,
  };
};

/** The folder's. */
export const memoryLock = (): MemoryLock => memoryLockOf("folder");

export interface SteppedClock extends AlarmClock {
  /** Each wait asked, in ms. */
  readonly slept: readonly Ms[];
}

/** The time by a clock that's stepped. */
class Stepped {
  #now: Ms;

  constructor(start: Ms) {
    this.#now = start;
  }

  get now(): Ms {
    return this.#now;
  }

  forward(ms: Ms): void {
    this.#now += ms;
  }
}

/** A clock from `start`, moved only by its own `sleep`, which runs each `later` come due; `onSleep` at each, as time passing. */
export const steppedClock = (start: Ms, onSleep?: () => void): SteppedClock => {
  const time = new Stepped(start);
  const slept: Ms[] = [];
  const due = new Map<() => void, Ms>();
  return {
    now: () => time.now,
    sleep: (ms) => {
      time.forward(ms);
      slept.push(ms);
      onSleep?.();
      for (const [run, at] of due) {
        if (at <= time.now && due.delete(run)) run();
      }
      return Promise.resolve();
    },
    later: (run, ms) => {
      due.set(run, time.now + ms);
      return () => {
        due.delete(run);
      };
    },
    slept,
  };
};

/** A wait of `ms` for a lock, for a test that's to be refused by one. */
export const waitOf = (ms: Ms): LockWait => ({ ms: () => lockWaitMsSchema.parse(ms) });
