import {
  type AskedById,
  type FactSchemas,
  type FactStore,
  type HeldStore,
  heldStoreSchema,
  type Look,
} from "dalbo-facts";
import type {
  ParityGap,
  SaysOfItself,
  SaysWhatItNeverTakes,
  WriteHoldingStore,
  WriteUndoingStore,
} from "dalbo-store-interface";

/** The stores put together, by what each can do and never by which it is (slice-062f, Design 1). Its name is only to say it by. */

type CopiedBy = ParityGap["copiedBy"];

/** The store that's written last of those that keep at once, so nothing is asked of it but to write. */
export interface LastStore<S extends FactSchemas<S>> {
  readonly store: FactStore<S> & Look<S> & AskedById<S> & SaysOfItself & SaysWhatItNeverTakes<S>;
  /** Who may copy a fact into it: said by whoever puts the stores together, since it can't be told from what it does. */
  readonly copiedBy: CopiedBy;
}

/** The two or three stores there are, null for one there isn't (slice-003a3, Design 5). */
export interface ParityParts<S extends FactSchemas<S>> {
  /** Holds its write open while the others write, and keeps it once they have (`writeHeld`). */
  readonly heldOpen: WriteHoldingStore<S> | null;
  /** Takes its write back where a later store refuses. It takes the store folder's lock itself, so its is the one every write takes first (slice-003a3, chosen 1). */
  readonly takenBack: WriteUndoingStore<S> | null;
  readonly last: LastStore<S> | null;
}

/** A store's name, as it says it of itself. */
export const nameOf = ({ writesTo }: Pick<SaysOfItself, "writesTo">): HeldStore =>
  heldStoreSchema.parse(writesTo.stores[0]?.shown);

/** Anybody may copy into a store that holds every author's facts, as the first two do. */
export const ANYBODY: CopiedBy = "anybody";
