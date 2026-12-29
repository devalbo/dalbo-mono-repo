import type { ShownWords } from "dalbo-brands";
import type { HeldStore } from "dalbo-facts";
import type { StoreUndoFailed } from "#src/someStores.contract.ts";

/** A store's own write failed, and so did its undo: `said` is the store's words for what it may hold, and `cause` what stopped the write. */
export class StoreUndoFailedError extends Error implements StoreUndoFailed {
  override readonly name = "StoreUndoFailedError";
  readonly store: HeldStore;

  constructor(store: HeldStore, said: ShownWords, how: Pick<ErrorOptions, "cause">) {
    super(said, how);
    this.store = store;
  }
}
