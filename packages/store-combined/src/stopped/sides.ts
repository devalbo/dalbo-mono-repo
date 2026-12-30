import type { AskedById, FactSchemas, HeldStore, KeptOf, LockHold, Written } from "dalbo-facts";
import type { ParityGap, SaysOfItself } from "dalbo-store-interface";
import { ANYBODY, nameOf, type ParityParts } from "#src/parts.ts";

/** The stores as a finishing fills them, whichever they are (slice-062g, Design 3). */

/** One of the stores, as a finishing fills it. */
export interface Side<S extends FactSchemas<S>> extends AskedById<S> {
  readonly store: HeldStore;
  readonly copiedBy: ParityGap["copiedBy"];
  readonly keep: (rows: readonly KeptOf<S>[], hold: LockHold) => Promise<Written>;
}

const sideOf = <S extends FactSchemas<S>>(
  store: AskedById<S> & SaysOfItself,
  copiedBy: Side<S>["copiedBy"],
  keep: Side<S>["keep"],
): Side<S> => ({ store: nameOf(store), copiedBy, everyRowOf: store.everyRowOf, keep });

/** Each there is, in the order a write goes through them. */
export const sidesOf = <S extends FactSchemas<S>>({
  takenBack,
  last,
  heldOpen,
}: ParityParts<S>): readonly Side<S>[] => [
  ...(takenBack === null ? [] : [sideOf<S>(takenBack, ANYBODY, takenBack.keepHeld)]),
  ...(last === null ? [] : [sideOf<S>(last.store, last.copiedBy, last.store.keep)]),
  ...(heldOpen === null ? [] : [sideOf<S>(heldOpen, ANYBODY, heldOpen.keep)]),
];
