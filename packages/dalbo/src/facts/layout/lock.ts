import { holdLock } from "../json/lockHeld.ts";
import { nodeLock } from "../../adapters/node/lock.ts";
import type { HoldingFolderLockTimed } from "../../recording/usage/lockTimings.contract.ts";

export { StoreLocked } from "../json/storeLocked.ts";

/**
 * dalbo's one writer's lock on a store folder (slice-003a2c, Design 1; implementation, choice 2),
 * on Node's port (slice-003a3, chosen 2 and 10), so its callers don't change: `init`,
 * `facts copy`, `facts import` and `facts migrate` take it, and the JSON store's writes.
 */

/** Runs `body` holding the folder's lock, given the hold, and lets it go after, however it ends. */
export const holdingLock: HoldingFolderLockTimed = (folder, body, lockWait, timing) =>
  holdLock(nodeLock, timing, folder, body, lockWait);
