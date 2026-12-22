import { nodeClock } from "../../../src/adapters/node/lock.ts";
import type { Clock } from "../../../src/facts/json/lockHeld.ts";
import type { LockTimes, LockTiming } from "../../../src/recording/usage/lockTimings.contract.ts";
import { type LockTold, takenLocks } from "./takenLocks.ts";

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

/** Node's clock, and nobody told (slice-033a). */
export const NODE_TIMING: LockTiming = { clock: nodeClock, times: UNTOLD };

/** `clock`, and nobody told. */
export const timedBy = (clock: Clock): LockTiming => ({ clock, times: UNTOLD });

/** `clock`, and what was told, in order. */
export const toldBy = (
  clock: Clock,
): { readonly timing: LockTiming; readonly told: readonly LockTold[] } => {
  const { times, told } = takenLocks();
  return { timing: { clock, times }, told };
};
