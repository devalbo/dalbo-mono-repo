import { StoreWriteError } from "./storeWriteError.ts";

/**
 * SQLite's COMMIT failed (a full disk, say), and the transaction was undone: nothing it wrote is
 * kept. Thrown by the SQLite store; it reaches commands as the `StoreWriteError` it is, and the pair
 * says when Evolu stored the facts all the same (slice-003a1, implementation, chosen 3).
 */
export class CommitFailed extends StoreWriteError {
  constructor(thrown: unknown) {
    super("sqlite", thrown, []);
    this.name = "CommitFailed";
  }
}
