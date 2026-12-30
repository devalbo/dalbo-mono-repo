import { holdLock, type LockPort } from "dalbo-facts";
import type { HoldingFolderLockTimed } from "#src/recording/usage/lockTimings.contract.ts";

/**
 * dalbo's one writer's lock on a store folder (slice-003a2c, Design 1; implementation, choice 2),
 * on the port `adapters` gives it (slice-062a), so its callers don't change: `init`,
 * `facts copy`, `facts import` and `facts migrate` take it, and the JSON store's writes.
 */

/** Runs `body` holding the folder's lock, given the hold, and lets it go after, however it ends. */
export const holdingLockBy =
  (lock: LockPort): HoldingFolderLockTimed =>
  (folder, body, lockWait, timing) =>
    holdLock({ lock, timing, folder, lockWait }, body);
