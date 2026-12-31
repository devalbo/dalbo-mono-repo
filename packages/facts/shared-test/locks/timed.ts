import { realClock, type Clock } from "#src/basics/clock.ts";
import type { HeldLock, LockTimes, LockTiming, TimesPart } from "#src/basics/lockTiming.ts";
import {
  type HolderNaming,
  holderSchema,
  type WaitSeen,
  waitSeenSchema,
} from "#src/stores/holder.contract.ts";
import type { LockWaitMs } from "#src/stores/lockWait.ts";
import { StoreLocked } from "#src/stores/storeLocked.ts";
import type { StoreFolder } from "#src/stores/storeWhere.ts";
import { type TakenLocks, takenLocks } from "./takenLocks.ts";

/** Told, and nothing made of it. */
const untold = (): void => {
  // nothing to do
};

/** Lock times nobody reads: for a test that isn't about them. */
export const UNTOLD: LockTimes = {
  waited: untold,
  held: untold,
  refused: untold,
};

/** A hold's parts done, and none timed: for a test that isn't about where a hold's time went (slice-033d3). */
export const unparted: TimesPart = (...[, body]) => body();

const nothing = (): Promise<void> => Promise.resolve();

/** No notes left, and nobody seen: for a test that isn't about who has a lock (slice-033d1). */
export const UNNAMED: HolderNaming = {
  notesIn: () => ({ had: nothing, letGo: nothing, who: () => Promise.resolve(null) }),
  me: () =>
    holderSchema.parse({
      process: 1,
      clanker: null,
      command: "slices",
      since: "2026-12-28T00:00:00.000Z",
    }),
};

/** A wait of so long, and nobody seen to have the lock. */
export const waitUnseen = (lock: HeldLock, waitedMs: WaitSeen["waitedMs"]): WaitSeen => ({
  lock,
  waitedMs,
  seen: [],
});

/** A lock not had, and nobody seen to have it. */
export const lockedBySomebody = (
  folder: StoreFolder,
  waitMs: LockWaitMs,
  lock: HeldLock,
): StoreLocked =>
  new StoreLocked(folder, waitMs, waitSeenSchema.parse({ lock, waitedMs: waitMs, seen: [] }));

/** Node's clock, and nobody told (slice-033a). */
export const NODE_TIMING: LockTiming = {
  clock: realClock,
  times: UNTOLD,
  naming: UNNAMED,
  part: unparted,
};

/** `clock`, and nobody told. */
export const timedBy = (clock: Clock): LockTiming => ({
  clock,
  times: UNTOLD,
  naming: UNNAMED,
  part: unparted,
});

interface ToldBy extends Pick<TakenLocks, "told"> {
  readonly timing: LockTiming;
}

/** `clock`, and what was told, in order. */
export const toldBy = (clock: Clock): ToldBy => {
  const { times, told } = takenLocks();
  return { timing: { clock, times, naming: UNNAMED, part: unparted }, told };
};
