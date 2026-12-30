import type { ShownWords } from "dalbo-brands";
import {
  CommitFailed,
  type HeldStore,
  LabelRefused,
  StoreWriteError,
  ValueUnknown,
  whyOf,
} from "dalbo-facts";
import {
  isForEveryCommand,
  LineUnreadableError,
  StoreUndoFailedError,
} from "dalbo-store-interface";

/** Whose a refusal of the stores together is, and which of them hold the write all the same (slice-003a3, chosen 1). */

/** Whether what was thrown is no store's fault, as no config to read a setting from: said as it is, whoever met it. Given by whoever puts the stores together. */
export type IsNotTheStores = (thrown: Error) => boolean;

/**
 * Said as it is, whichever store found it: a word off the repo's list, a label its rules refuse, a
 * log's line gone bad, the store locked or not writable, or what's no store's.
 */
const saidAsItIs = (thrown: Error, isNotTheStores: IsNotTheStores): boolean =>
  thrown instanceof ValueUnknown ||
  thrown instanceof LabelRefused ||
  thrown instanceof LineUnreadableError ||
  isForEveryCommand(thrown) ||
  isNotTheStores(thrown);

/** For a write's `catch`: refused with what `said` makes of what was thrown. */
export const refusedAs =
  (said: (thrown: Error) => Error) =>
  (error: Error): Promise<never> =>
    Promise.reject(said(error));

/** What the store whose write is taken back threw, as the stores' refusal: held by it only when its own undo failed. */
export const firstRefusal = (
  store: HeldStore,
  thrown: Error,
  isNotTheStores: IsNotTheStores,
): Error =>
  saidAsItIs(thrown, isNotTheStores)
    ? thrown
    : new StoreWriteError(
        store,
        thrown,
        thrown instanceof StoreUndoFailedError ? [thrown.store] : [],
      );

/** What a store threw as a stopped write was finished in it, `file` its note: the command's own rows are in no store, so it's held by none (slice-062g, Design 5). */
export const finishingRefused = (
  thrown: Error,
  file: ShownWords,
  { store, isNotTheStores }: Blame,
): Error => {
  if (saidAsItIs(thrown, isNotTheStores)) return thrown;
  const cause = new Error(`as it finished ${file}: ${whyOf(thrown)}`, { cause: thrown });
  return new StoreWriteError(store, cause, []);
};

/** Whose a throw is that no store has said for itself, and what's no store's. */
export interface Blame {
  readonly store: HeldStore;
  readonly isNotTheStores: IsNotTheStores;
}

/**
 * What was thrown under the hold of the store held open, as the stores say it: a word off the repo's list as it is,
 * the writer's to put right, before any store was asked (slice-003a2a, V3); another store's refusal
 * as it is (the held write undone); anything else its own, held by those that had stored: at its
 * COMMIT, or at a step before it, the others have it, so copying completes it (slice-003a1,
 * implementation, chosen 3; slice-033d2).
 */
export const heldError = (
  thrown: Error,
  storedIn: ReadonlySet<HeldStore>,
  { store, isNotTheStores }: Blame,
): Error => {
  if (saidAsItIs(thrown, isNotTheStores)) return thrown;
  // Asked first: a `CommitFailed` is a `StoreWriteError` too, and doesn't know who else holds them.
  if (thrown instanceof CommitFailed)
    return new StoreWriteError(store, thrown.cause, [...storedIn]);
  return thrown instanceof StoreWriteError
    ? thrown
    : new StoreWriteError(store, thrown, [...storedIn]);
};
