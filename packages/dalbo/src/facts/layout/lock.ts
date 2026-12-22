import { holdLock } from "../json/lockHeld.ts";
import { nodeClock, nodeLock } from "../../adapters/node/lock.ts";
import type { HoldingFolderLock } from "../storeHolding.contract.ts";

export { StoreLocked } from "../json/storeLocked.ts";

/**
 * dalbo's one writer's lock on a store folder (slice-003a2c, Design 1; implementation, choice 2),
 * on Node's port (slice-003a3, chosen 2 and 10), so its callers don't change: `init`,
 * `facts copy`, `facts import` and `facts migrate` take it, and the JSON store's writes.
 */

/** Runs `body` holding the folder's lock, given the hold, and lets it go after, however it ends. */
export const holdingLock: HoldingFolderLock = (folder, body, lockWait) =>
  holdLock(nodeLock, nodeClock, folder, body, lockWait);
