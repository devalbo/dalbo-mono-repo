import { type FactId, type HeldStore, StoreWriteError, type Written } from "dalbo-facts";
import type { UndoableWrite } from "dalbo-store-interface";
import { firstRefusal, type IsNotTheStores, refusedAs } from "#src/writing/blamed.ts";

/** A write through the stores but the one held open, and the first's taken back where the last refuses it (slice-003a3, chosen 1). */

/** One store's write, and its name to say it by. */
interface Turn<W extends Written> {
  readonly name: HeldStore;
  readonly take: () => Promise<W>;
}
/** The write as the others take it, null for one there isn't. */
export interface Others {
  readonly takenBack: Turn<UndoableWrite> | null;
  readonly last: Turn<Written> | null;
}
/** A write that's in, by the store that can take it back. */
type Undoable = Pick<UndoableWrite, "undo"> & Pick<Turn<UndoableWrite>, "name">;

/** The write taken back, if one was made: the stores left holding it, none unless that fails. */
const leftIn = async (first: Undoable | null): Promise<readonly HeldStore[]> => {
  if (first === null) return [];
  try {
    await first.undo();
    return [];
  } catch {
    return [first.name];
  }
};

/** The last store's refusal, the write before it taken back, and said to be held there where that fails. */
const lastRefused =
  (store: HeldStore, first: Undoable | null) =>
  (error: Error): Promise<never> =>
    leftIn(first).then((left) => refusedAs(() => new StoreWriteError(store, error, left))(error));

/**
 * The write that can be taken back, then the last store's, giving the ids either added. The last refusing
 * takes the first's back, under the same hold; that failing too leaves the first
 * holding them (slice-003a3, chosen 1).
 */
export const othersTake = async (
  { takenBack, last }: Others,
  isNotTheStores: IsNotTheStores,
): Promise<readonly FactId[]> => {
  const first = await takenBack
    ?.take()
    .catch(refusedAs((error) => firstRefusal(takenBack.name, error, isNotTheStores)));
  const undoable =
    takenBack === null || first === undefined ? null : { name: takenBack.name, undo: first.undo };
  const second = await last?.take().catch(lastRefused(last.name, undoable));
  return [first, second].flatMap((written) => [...(written?.ids ?? [])]);
};
