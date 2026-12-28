import type { StoreFolder } from "./storeWhere.ts";
import { type LockWait, type LockWaitMs, msSince } from "./lockWait.ts";
import type { FolderLock, HoldLockTimed, LockTiming } from "#src/basics/lockTiming.ts";
import type { WaitSeen } from "#src/stores/holder.contract.ts";
import { noted, type Watching, watching } from "#src/stores/holding/watching.ts";
import { Inside } from "#src/stores/holding/inside.ts";
import { durationMsSchema } from "#src/kinds/brands.ts";
import { notHad } from "./storeLocked.ts";

/**
 * The store folder's lock, its core (slice-003a3, Design 11 and chosen 2): taken through a port
 * that tries once and never waits, its wait timed by a clock, so `STORE_LOCKED` past the wait is a
 * unit test with a stepped clock. Node's port is SQLite's `BEGIN EXCLUSIVE` on `dalbo-store.lock`
 * (`dalbo-store-sqlite`'s `nodeLock.ts`).
 */

/** Takes the lock if it's free: its release, or null when another holds it. */
export interface LockPort {
  /** Which lock it is, as it's timed and refused by. */
  readonly of: FolderLock;
  readonly tryTake: (folder: StoreFolder) => Promise<(() => Promise<void>) | null>;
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
const RETRY_MS = durationMsSchema.parse(20);

/** Whose lock, and how long it's waited for. */
interface Wanted {
  readonly folder: StoreFolder;
  readonly waitMs: LockWaitMs;
}

/** Refused, told, and said with who was seen to have it, looked at once more. */
const refusedAfter = async (
  { times }: LockTiming,
  { look, seen }: Watching,
  { folder, waitMs, waitedMs }: Wanted & Pick<WaitSeen, "waitedMs">,
): Promise<never> => {
  await look();
  const wait = seen(waitedMs);
  times.waited(wait);
  times.refused(wait.lock);
  return notHad(folder, waitMs, wait);
};

/** The lock taken, tried again every 20 ms until `waitMs` is out; then `StoreLocked`. Its wait told either way, and who has it looked at meanwhile. */
const taken = async (
  port: LockPort,
  timing: LockTiming,
  { folder, waitMs }: Wanted,
): Promise<() => Promise<void>> => {
  const { clock, times } = timing;
  const { of: lock } = port;
  const watch = watching(timing, { folder, lock });
  const from = clock.now();
  for (;;) {
    const release = await port.tryTake(folder);
    const waitedMs = msSince(clock, from);
    const out = clock.now() >= from + waitMs;
    if (release !== null) {
      times.waited(watch.seen(waitedMs));
      return release;
    }
    if (out) return refusedAfter(timing, watch, { folder, waitMs, waitedMs });
    await watch.lookIfDue();
    await clock.sleep(RETRY_MS);
  }
};

/**
 * Runs `body` holding `folder`'s lock, given the hold, and lets it go after, however `body` ends.
 * A take while this process holds it waits like any other, and is refused past the wait: a path
 * that forgets its hold fails loudly, and never deadlocks unseen (chosen 2). The hold is told once
 * it's let go (slice-033a).
 */
export const holdLock: HoldLockTimed = async (port, timing, folder, body, lockWait) => {
  const release = await taken(port, timing, { folder, waitMs: lockWait.ms() });
  const from = timing.clock.now();
  try {
    return await noted(timing, { folder, lock: port.of }, () => body(new LockHold(folder)));
  } finally {
    await release();
    timing.times.held(port.of, msSince(timing.clock, from));
  }
};

/** What a store takes its folder's lock by: the ports, the wait, and the hold it was opened under, if any. */
export interface Locking {
  readonly folder: StoreFolder;
  readonly held: LockHold | null;
  readonly lock: LockPort;
  readonly timing: LockTiming;
  readonly lockWait: LockWait;
}

/** A store's writes under its folder's lock, and its `exclusive`. */
export interface Locked {
  /** `body` under the hold given, the running `exclusive`'s, or the lock taken for it. */
  readonly locking: <R>(body: (hold: LockHold) => Promise<R>) => Promise<R>;
  /** `body` under the lock, which every write in it uses. */
  readonly exclusive: <R>(body: () => Promise<R>) => Promise<R>;
}

/** The one rule for a store that takes the folder's lock itself: the JSON store, and Evolu alone (slice-033). */
export const lockedOver = ({ folder, held, lock, timing, lockWait }: Locking): Locked => {
  const inside = new Inside();
  const locking: Locked["locking"] = (body) => {
    const hold = held ?? inside.hold;
    return hold === null ? holdLock(lock, timing, folder, body, lockWait) : body(hold);
  };
  return {
    locking,
    exclusive: (body) => locking((hold) => inside.during(hold, body)),
  };
};

/** The two writes a store has for one held with others: its facts, and rows kept as they are. */
export type HeldWrite = "writeHeld" | "keepHeld";
