import type { Inferred } from "dalbo-brands";
import { type HeldStore, StoreWriteError, whyOf } from "dalbo-facts";
import { StoreUndoFailedError } from "#src/errors/storeUndoFailed.ts";
import type { keptInSchema } from "#src/storeSays.contract.ts";
import type { Filled } from "#src/whole/filled.ts";

/** Stores being made whole, stopped partway: they're filled one after another, each by itself, so which had theirs is said (slice-033d2, Design 2). */

/** How far it has got. */
export interface SoFar extends Pick<Filled, "copied"> {
  /** The stores that have had theirs. */
  readonly filled: readonly HeldStore[];
  /** Those lost ones whose files are still where they're filled, and not in their place. */
  readonly apart: readonly HeldStore[];
}

/** Whether the store that stopped it has what it was given: `perhaps` where it couldn't undo what it had begun. */
type Had = Inferred<typeof keptInSchema>;

const hadOf = (store: HeldStore, { filled, apart }: SoFar): Had =>
  filled.includes(store) && !apart.includes(store) ? "kept" : "not-kept";

/** The store it stopped at, and how far it had got. Asked again, it goes on from there. */
export class CopyStoppedError extends Error {
  readonly refused: StoreWriteError;
  readonly soFar: SoFar;
  /** `kept`: the store had them, and failed after, as it closed. */
  readonly had: Had;

  constructor(store: HeldStore, thrown: StoreWriteError["cause"], soFar: SoFar) {
    const refused = new StoreWriteError(store, thrown, []);
    const had = thrown instanceof StoreUndoFailedError ? "perhaps" : hadOf(store, soFar);
    super(
      had === "kept" ? `${store} failed once it had them (${whyOf(thrown)})` : refused.message,
      { cause: refused },
    );
    this.name = "CopyStoppedError";
    this.refused = refused;
    this.soFar = soFar;
    this.had = had;
  }
}
