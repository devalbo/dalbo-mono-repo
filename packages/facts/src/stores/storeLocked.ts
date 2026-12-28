import type { LockWaitMs } from "./lockWait.ts";
import type { HeldLock, StoreLockedOf } from "#src/basics/lockTiming.ts";
import type { WaitSeen } from "#src/stores/holder.contract.ts";
import { STORE_FILES, type StoreFile, type StoreFolder } from "./storeWhere.ts";

/** The file whose lock was held: the store folder's own, the pages' beside it, or SQLite's on its store. */
const HELD_FILE: Readonly<Record<HeldLock, StoreFile>> = {
  folder: STORE_FILES.lock,
  pages: STORE_FILES.pagesLock,
  sqlite: STORE_FILES.sqlite,
};
/** The name of the file a lock is on, in the store's folder. */
export const lockFileOf = (lock: HeldLock): StoreFile => HELD_FILE[lock];

/**
 * A store's lock wasn't had in `waitMs`: another dalbo holds it (slice-003a2c, Design 1), the store
 * folder's or SQLite's, as `held` says (slice-033), and `wait` who was seen to have it (slice-033d1).
 */
export class StoreLocked extends Error implements StoreLockedOf {
  readonly folder: StoreFolder;
  readonly waitMs: LockWaitMs;
  readonly held: HeldLock;
  readonly wait: WaitSeen;

  constructor(folder: StoreFolder, waitMs: LockWaitMs, wait: WaitSeen) {
    super(
      `another dalbo holds ${folder}/${HELD_FILE[wait.lock]}, still after ${String(waitMs)} ms`,
    );
    this.folder = folder;
    this.waitMs = waitMs;
    this.held = wait.lock;
    this.wait = wait;
  }
}

/** Said of a lock not had in its wait: the one place it's thrown from. */
export const notHad = (folder: StoreFolder, waitMs: LockWaitMs, wait: WaitSeen): never => {
  throw new StoreLocked(folder, waitMs, wait);
};
