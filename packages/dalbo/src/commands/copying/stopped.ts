import { type HeldStore, StoreWriteError } from "dalbo-facts";
import { isForEveryCommand } from "dalbo-store-interface";
import { JournalLeftError, StoreUnreadable } from "dalbo-store-json";
import { writingOf } from "#src/commands/signed/writingOf.ts";
import { StoreMovedOn } from "#src/commands/store/judged.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";
import type { Copied } from "./held.ts";

/** `facts copy` stopped partway: it fills its stores one after another, each by itself, so which had theirs is said (slice-033d2, Design 2). */

export type SqliteApart = boolean;

/** How far a copy has got: all there is to copy, and the stores that have had theirs. */
export interface SoFar {
  readonly copied: readonly Copied[];
  readonly filled: readonly HeldStore[];
  /** SQLite's file is still where it's filled, and not in its place. */
  readonly sqliteApart: SqliteApart;
}

/** The store a copy stopped at, and what each has. */
export class CopyStoppedError extends Error {
  readonly refused: StoreWriteError;
  readonly writing: Writing | null;
  /** The log that's no log now, where that's what stopped it. */
  readonly goneBad: StoreUnreadable | null;

  constructor(refused: StoreWriteError, writing: Writing | null) {
    super(refused.message, { cause: refused });
    this.name = "CopyStoppedError";
    this.refused = refused;
    this.writing = writing;
    this.goneBad = refused.cause instanceof StoreUnreadable ? refused.cause : null;
  }
}

/** What's there of all there was to copy, one store having failed. */
const leftAt = ({ store, cause }: StoreWriteError, { copied, filled, sqliteApart }: SoFar) => {
  const types = new Map(copied.map(({ held: { id, type } }) => [id, type]));
  const into = copied.map(({ to }) => to);
  return writingOf([...types.values()], into, (each) => {
    if (each === store) return cause instanceof JournalLeftError ? "perhaps" : "not-kept";
    const isInPlace = each !== "sqlite" || !sqliteApart;
    return filled.includes(each) && isInPlace ? "kept" : "not-kept";
  });
};

/** Said for every command as it is elsewhere: a store held, not writable or moved on. */
const isSaidElsewhere = <T>(thrown: T): thrown is T & Error =>
  isForEveryCommand(thrown) || [StoreMovedOn, ConfigInvalid].some((each) => thrown instanceof each);

/** `run`, what `store` threw said with how far the copy had got. */
export const stoppingAt = async <T>(
  store: HeldStore,
  soFar: SoFar,
  run: () => Promise<T>,
): Promise<T> => {
  try {
    return await run();
  } catch (error) {
    if (isSaidElsewhere(error)) throw error;
    // SQLite's failed COMMIT is a store's refusal already: what's under it is said, and not twice whose it is
    const refused = new StoreWriteError(
      store,
      error instanceof StoreWriteError ? error.cause : error,
    );
    throw new CopyStoppedError(refused, leftAt(refused, soFar));
  }
};
