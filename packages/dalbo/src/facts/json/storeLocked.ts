import type { LockWaitMs } from "../lockWait.ts";
import type { HeldLock, StoreLockedOf } from "../storeHolding.contract.ts";
import { STORE_FILES, type StoreFolder } from "../storeWhere.ts";

/** The file whose lock was held: the store folder's own, or SQLite's on its store. */
const HELD_FILE = { folder: STORE_FILES.lock, sqlite: STORE_FILES.sqlite } as const;

/**
 * A store's lock wasn't had in `waitMs`: another dalbo holds it (slice-003a2c, Design 1), the store
 * folder's or SQLite's, as `held` says (slice-033).
 */
export class StoreLocked extends Error implements StoreLockedOf {
  readonly folder: StoreFolder;
  readonly waitMs: LockWaitMs;
  readonly held: HeldLock;

  constructor(folder: StoreFolder, waitMs: LockWaitMs, held: HeldLock) {
    super(`another dalbo holds ${folder}/${HELD_FILE[held]}, still after ${String(waitMs)} ms`);
    this.folder = folder;
    this.waitMs = waitMs;
    this.held = held;
  }
}
