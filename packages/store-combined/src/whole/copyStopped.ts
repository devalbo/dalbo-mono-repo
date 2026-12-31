import { type HeldStore, StoreWriteError, thrownSchema } from "dalbo-facts";
import { CopyStoppedError, isForEveryCommand, type SoFar } from "dalbo-store-interface";
import type { IsNotTheStores } from "#src/writing/blamed.ts";

/** Stores being made whole, stopped partway: they're filled one after another, each by itself, so which had theirs is said (slice-033d2, Design 2). */

/** What a store has come to. */
type OfAStore = "filled" | "in-place";
/** A step: what each store lacks found, one filled, or a lost one put in its place. */
type Step =
  | ({ readonly is: "compared" } & Pick<SoFar, "copied" | "apart">)
  | { readonly is: OfAStore; readonly store: HeldStore };
/** Its steps till now, each added as it's reached, for whatever stops it. */
export interface Reached {
  readonly soFar: () => SoFar;
  readonly add: (step: Step) => void;
}

const storesOf = (steps: readonly Step[], was: OfAStore): readonly HeldStore[] =>
  steps.flatMap((step) => (step.is !== "compared" && step.is === was ? [step.store] : []));

export const reachedNothing = (): Reached => {
  const steps = new Set<Step>();
  return {
    soFar: () => {
      const all = [...steps];
      const compared = all.find((step) => step.is === "compared");
      const placed = storesOf(all, "in-place");
      return {
        copied: compared?.copied ?? [],
        filled: storesOf(all, "filled"),
        apart: (compared?.apart ?? []).filter((store) => !placed.includes(store)),
      };
    },
    add: (step) => {
      steps.add(step);
    },
  };
};

/** The store that's asked, how far it has got, and what's no store's fault. */
export interface Stopping {
  readonly store: HeldStore;
  readonly reached: Reached;
  readonly isNotTheStores: IsNotTheStores;
}

/** SQLite's failed COMMIT is a store's refusal already: what's under it is said, and not twice whose it is. */
const stoppedAt = (
  store: HeldStore,
  thrown: StoreWriteError["cause"],
  soFar: SoFar,
): Promise<never> =>
  Promise.reject(
    new CopyStoppedError(
      store,
      thrown instanceof StoreWriteError ? thrown.cause : thrownSchema.parse(thrown),
      soFar,
    ),
  );

/** `run`, what the store threw said with how far it had got by then. Thrown on as it is where every command says it: a store held, or not writable. */
export const stoppingAt = async <T>(
  { store, reached, isNotTheStores }: Stopping,
  run: () => Promise<T>,
): Promise<T> => {
  try {
    return await run();
  } catch (error) {
    if (isForEveryCommand(error) || (error instanceof Error && isNotTheStores(error))) throw error;
    return stoppedAt(store, thrownSchema.parse(error), reached.soFar());
  }
};
