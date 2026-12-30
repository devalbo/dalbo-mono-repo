import { shownWords } from "dalbo-brands";
import { type HeldStore, StoreWriteError } from "dalbo-facts";
import {
  type AfterFailure,
  noneHasIt,
  type OwnWrites,
  type SaysOfItself,
  StoreUndoFailedError,
  type WriteFailed,
  storesSaid,
} from "dalbo-store-interface";

/** What the stores together say of themselves (slice-062e): each is asked of its own, and what the others have is added here. */

/** Which stores have the write all the same, and whether it was refused by the one that's held open, once they had it. */
interface Refusal extends Pick<StoreWriteError, "store" | "heldBy"> {
  readonly atItsLastStep: boolean;
}

/** Why a write that other stores hold all the same, or may, is copied over and not run again (slice-003a3, chosen 1). */
const heldElsewhere = ({ store, heldBy, atItsLastStep }: Refusal): AfterFailure => ({
  is: "copy-over",
  since: shownWords(
    atItsLastStep
      ? `${storesSaid(heldBy)} took them, so copying them to ${store} completes the write`
      : `${storesSaid(heldBy)} couldn't take them back, so it may hold them after its next open: make the stores the same before running it again`,
  ),
});

/** What each has once one refused: the held store's last step failing leaves it in the others, and any other's is undone everywhere, but where an undo failed. */
const leftIn = (
  { heldBy, atItsLastStep }: Refusal,
  stores: OwnWrites["stores"],
): WriteFailed["left"] =>
  stores.map((each) => {
    if (!heldBy.includes(each.shown)) return { store: each, has: "not-kept" };
    return { store: each, has: atItsLastStep ? "kept" : "perhaps" };
  });

/** A store's own answer, the others beside it that haven't got the write. */
const amongAll = (own: WriteFailed, stores: OwnWrites["stores"]): WriteFailed => ({
  ...own,
  left: stores.map(
    (each) =>
      own.left.find(({ store }) => store.shown === each.shown) ?? { store: each, has: "not-kept" },
  ),
});

/** Which of them threw it, where the error says. */
const refusing = (thrown: Error): HeldStore | null =>
  thrown instanceof StoreWriteError || thrown instanceof StoreUndoFailedError ? thrown.store : null;

/** `each` in the order they're said, `heldOpen` the one of them whose write is held open, by its name. */
export const saysTogether = (
  each: readonly SaysOfItself[],
  heldOpen: HeldStore | null,
): SaysOfItself => {
  const stores = each.flatMap(({ writesTo }) => writesTo.stores);
  const oneOf = (store: HeldStore | null) =>
    each.find(({ writesTo }) => writesTo.stores.some(({ shown }) => shown === store));
  return {
    writesTo: { stores, pages: each.some(({ writesTo }) => writesTo.pages) },
    writeFailed: (thrown, me) => {
      const own = oneOf(refusing(thrown))?.writeFailed(thrown, me);
      if (own === undefined) return noneHasIt(stores);
      if (!(thrown instanceof StoreWriteError)) return amongAll(own, stores);
      const { store, heldBy } = thrown;
      const refusal: Refusal = { store, heldBy, atItsLastStep: store === heldOpen };
      return {
        ...own,
        left: leftIn(refusal, stores),
        after: heldBy.length > 0 ? heldElsewhere(refusal) : { is: "run-again" },
      };
    },
  };
};
