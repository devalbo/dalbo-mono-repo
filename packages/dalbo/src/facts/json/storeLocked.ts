import { STORE_FILES, type StoreFolder } from "../storeWhere.ts";

/** A store folder's lock wasn't had in `waitMs`: another dalbo holds it (slice-003a2c, Design 1). */
export class StoreLocked extends Error {
  readonly folder: StoreFolder;
  readonly waitMs: number;

  constructor(folder: StoreFolder, waitMs: number) {
    super(`another dalbo holds ${folder}/${STORE_FILES.lock}, still after ${String(waitMs)} ms`);
    this.folder = folder;
    this.waitMs = waitMs;
  }
}
