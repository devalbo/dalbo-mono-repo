import { shownWords } from "dalbo-brands";
import { type HeldStore, StoreWriteError } from "dalbo-facts";
import {
  type AfterFailure,
  noneHasIt,
  type OwnWrites,
  type SaysOfItself,
  storeNamed,
  StoreUndoFailedError,
  type WriteFailed,
  type WritesTo,
} from "dalbo-store-interface";
import { storesSaid } from "#src/facts/storesSaid.ts";

/** What the stores together say of themselves (slice-062e): each is asked of its own, and what the others have is added here. */

/** Why a write that other stores hold all the same, or may, is copied over and not run again (slice-003a3, chosen 1). */
const heldElsewhere = ({ store, heldBy }: StoreWriteError): AfterFailure => ({
  is: "copy-over",
  since: shownWords(
    store === "sqlite"
      ? `${storesSaid(heldBy)} took them, so copying them to sqlite completes the write`
      : "the JSON store's undo failed too, so it may hold them after its next open: make the stores the same before running it again",
  ),
});

/** What each has once one refused: SQLite's last step failing leaves it in the others, and any other's is undone everywhere, but where an undo failed. */
const leftIn = (
  { store, heldBy }: StoreWriteError,
  stores: OwnWrites["stores"],
): WriteFailed["left"] =>
  stores.map((each) => {
    if (!heldBy.includes(each.shown)) return { store: each, has: "not-kept" };
    return { store: each, has: store === "sqlite" ? "kept" : "perhaps" };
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

export const saysTogether = (each: readonly SaysOfItself[]): SaysOfItself => {
  const stores = each.flatMap(({ writesTo }) => writesTo.stores);
  const oneOf = (store: HeldStore | null) =>
    each.find(({ writesTo }) => writesTo.stores.some(({ shown }) => shown === store));
  return {
    writesTo: { stores, pages: each.some(({ writesTo }) => writesTo.pages) },
    writeFailed: (thrown, me) => {
      const own = oneOf(refusing(thrown))?.writeFailed(thrown, me);
      if (own === undefined) return noneHasIt(stores);
      if (!(thrown instanceof StoreWriteError)) return amongAll(own, stores);
      return {
        ...own,
        left: leftIn(thrown, stores),
        after: thrown.heldBy.length > 0 ? heldElsewhere(thrown) : { is: "run-again" },
      };
    },
  };
};

/** How far a write of an opened store goes, of all that the workspace's config holds: what it says itself, and the stores it doesn't reach. */
export const writesToOf = (
  { stores, pages }: OwnWrites,
  holds: readonly HeldStore[],
): WritesTo => ({
  stores,
  pages,
  lacks: holds
    .filter((held) => !stores.some(({ shown }) => shown === held))
    .map((held) => storeNamed(held)),
});
