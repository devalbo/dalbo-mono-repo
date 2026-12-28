import { type HeldStore, StoreWriteError, whyOf } from "dalbo-facts";
import { isForEveryCommand } from "dalbo-store-interface";
import { JournalLeftError, StoreUnreadable } from "dalbo-store-json";
import { withWriting, writingOf } from "#src/commands/signed/writingOf.ts";
import type { CommandResult } from "#src/commands/result.ts";
import { StoreMovedOn } from "#src/commands/store/judged.ts";
import { ConfigInvalid } from "#src/workspace/workspaceConfig.ts";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";
import type { Copied } from "./held.ts";

/** `facts copy` stopped partway: it fills its stores one after another, each by itself, so which had theirs is said (slice-033d2, Design 2). */

export type SqliteApart = boolean;
type HadThem = boolean;

/** How far a copy has got: all there is to copy, and the stores that have had theirs. */
export interface SoFar {
  readonly copied: readonly Copied[];
  readonly filled: readonly HeldStore[];
  /** SQLite's file is still where it's filled, and not in its place. */
  readonly sqliteApart: SqliteApart;
}

/** A step of a copy: what each store lacks found, one filled, or SQLite's file put in its place. */
type Step =
  | ({ readonly is: "compared" } & Pick<SoFar, "copied" | "sqliteApart">)
  | { readonly is: "filled"; readonly store: HeldStore }
  | { readonly is: "in-place" };
/** Its steps till now, each added as it's reached, for whatever stops it. */
export interface CopyReached {
  readonly soFar: () => SoFar;
  readonly add: (step: Step) => void;
}
export const copyReached = (): CopyReached => {
  const steps = new Set<Step>();
  return {
    soFar: () => {
      const all = [...steps];
      const compared = all.find((step) => step.is === "compared");
      return {
        copied: compared?.copied ?? [],
        filled: all.flatMap((step) => (step.is === "filled" ? [step.store] : [])),
        sqliteApart: compared?.sqliteApart === true && all.every(({ is }) => is !== "in-place"),
      };
    },
    add: (step) => {
      steps.add(step);
    },
  };
};

/** What `store` has, as far as it's known. */
const has = (writing: Writing | null, store: HeldStore) =>
  writing?.stores.find((each) => each.store === store)?.has ?? null;

/** The store a copy stopped at, and what each has. */
export class CopyStoppedError extends Error {
  readonly refused: StoreWriteError;
  readonly writing: Writing | null;
  /** The store had them, and failed after: as it closed. */
  readonly hadThem: HadThem;
  /** The log that's no log now, where that's what stopped it. */
  readonly goneBad: StoreUnreadable | null;

  constructor(refused: StoreWriteError, writing: Writing | null) {
    const hadThem = has(writing, refused.store) === "kept";
    super(
      hadThem
        ? `${refused.store} failed once it had them (${whyOf(refused.cause)})`
        : refused.message,
      { cause: refused },
    );
    this.name = "CopyStoppedError";
    this.refused = refused;
    this.writing = writing;
    this.hadThem = hadThem;
    this.goneBad = refused.cause instanceof StoreUnreadable ? refused.cause : null;
  }
}

/** What's there of all there was to copy: a store that was filled has it, but for SQLite's file still apart. `perhaps` names one that can't be told of. */
const leftOf = ({ copied, filled, sqliteApart }: SoFar, perhaps: HeldStore | null) => {
  const types = new Map(copied.map(({ held: { id, type } }) => [id, type]));
  const into = copied.map(({ to }) => to);
  return writingOf([...types.values()], into, (each) => {
    if (each === perhaps) return "perhaps";
    const isInPlace = each !== "sqlite" || !sqliteApart;
    return filled.includes(each) && isInPlace ? "kept" : "not-kept";
  });
};

/** `refused` as it was, but a store's fault said elsewhere, as Evolu's failing only as it closes, after some had theirs: that says which. */
export const sayingWhatWasCopied = <T>(
  result: CommandResult<T>,
  reached: CopyReached,
): CommandResult<T> => {
  if (result.success) return result;
  const { error } = result;
  if (error.fault === undefined || error.fault.writing !== null) return result;
  return withWriting(error, leftOf(reached.soFar(), null));
};

/** Said for every command as it is elsewhere: a store held, not writable or moved on. */
const isSaidElsewhere = <T>(thrown: T): thrown is T & Error =>
  isForEveryCommand(thrown) || [StoreMovedOn, ConfigInvalid].some((each) => thrown instanceof each);

/** `run`, what `store` threw said with how far the copy had got by then. */
export const stoppingAt = async <T>(
  store: HeldStore,
  reached: CopyReached,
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
    const perhaps = refused.cause instanceof JournalLeftError ? store : null;
    throw new CopyStoppedError(refused, leftOf(reached.soFar(), perhaps));
  }
};
