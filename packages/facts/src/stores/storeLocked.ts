import type { LockWaitMs } from "./lockWait.ts";
import type { HeldLock, StoreLockedOf } from "../basics/lockTiming.ts";
import { STORE_FILES, type StoreFolder } from "./storeWhere.ts";

/** The file whose lock was held: the store folder's own, the pages' beside it, or SQLite's on its store. */
const HELD_FILE = {
  folder: STORE_FILES.lock,
  pages: STORE_FILES.pagesLock,
  sqlite: STORE_FILES.sqlite,
} as const;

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
