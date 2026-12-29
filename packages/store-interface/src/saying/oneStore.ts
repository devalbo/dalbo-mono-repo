import { type HeldStore, LabelRefused, ValueUnknown } from "dalbo-facts";
import { StoreUndoFailedError } from "#src/errors/storeUndoFailed.ts";
import type {
  FailedWhere,
  OwnWrites,
  SaysOfItself,
  StoreNamed,
  WriteFailed,
} from "#src/storeSays.contract.ts";
import { storeNamed } from "./named.ts";

/** What one store says of itself (slice-062e): each store's package gives its name, whether it keeps pages, and where it failed. */

/** A row that every store refuses the same: a word off the repo's list, or a label its rules refuse. It's no store's fault, so it has no place. */
const isTheRows = (thrown: Error): boolean =>
  thrown instanceof ValueUnknown || thrown instanceof LabelRefused;

/** A write that none of `stores` has, and which of them refused it can't be told, or that all of them would. */
export const noneHasIt = (stores: OwnWrites["stores"]): WriteFailed => ({
  stores: [...stores],
  where: null,
  left: stores.map((store) => ({ store, has: "not-kept" })),
  after: { is: "run-again" },
});

/** A store's name, whether it keeps pages, and its own half of what failed. */
interface OneStore {
  readonly store: HeldStore;
  readonly pages: boolean;
  readonly failedWhere: FailedWhere;
}

/** Its write undone, or its undo failed too, so that it may have it. */
const itsOwn = (thrown: Error, store: StoreNamed, where: WriteFailed["where"]): WriteFailed => {
  const mayHaveIt = thrown instanceof StoreUndoFailedError;
  return {
    stores: [store],
    where,
    left: [{ store, has: mayHaveIt ? "perhaps" : "not-kept" }],
    after: { is: mayHaveIt ? "look-first" : "run-again" },
  };
};

export const saysOfOne = ({ store, pages, failedWhere }: OneStore): SaysOfItself => {
  const named = storeNamed(store);
  return {
    writesTo: { stores: [named], pages },
    writeFailed: (thrown, me) =>
      isTheRows(thrown) ? noneHasIt([named]) : itsOwn(thrown, named, failedWhere(thrown, me)),
  };
};
