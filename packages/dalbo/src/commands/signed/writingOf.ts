import { counted } from "dalbo-brands";
import { type FactTypeName, type HeldStore, StoreWriteError } from "dalbo-facts";
import { StoreUndoFailedError } from "dalbo-store-interface";
import { z } from "zod";
import type { Refused, StoreFaulted } from "#src/commands/result.ts";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";

/** What was being written when a store failed, and which stores have it (slice-033d2, Design 2). */

type Has = Writing["stores"][number]["has"];
/** Whether a store has what was being written. */
export type HasIt = (store: HeldStore) => Has;

const manySchema = counted("rows", z.int().positive());

/** Where rows of `types` go, each of them to each of `stores`, as every write's do but `facts copy`'s. */
export const eachTo = (
  types: readonly FactTypeName[],
  stores: readonly HeldStore[],
): readonly HeldStore[] => types.flatMap(() => stores);

/**
 * Rows of `types`, one for each, on their way to `into`, which names a store once for each row it's to be given; null where there are
 * none, or nowhere for them to go.
 */
export const writingOf = (
  types: readonly FactTypeName[],
  into: readonly HeldStore[],
  has: HasIt,
): Writing | null => {
  const rows = [...Map.groupBy(types, (type) => type)].map(([type, each]) => ({
    type,
    many: manySchema.parse(each.length),
  }));
  const stores = [...Map.groupBy(into, (store) => store)].map(([store, its]) => ({
    store,
    lacked: manySchema.parse(its.length),
    has: has(store),
  }));
  return rows.length === 0 || stores.length === 0 ? null : { rows, stores };
};

/**
 * What each store has after a write failed: SQLite's last step failing leaves it in the others; any other's is undone
 * everywhere, but for the JSON store's where its undo failed too, which can't be told till it's next opened.
 */
export const leftBy =
  (thrown: Error): HasIt =>
  (store) => {
    if (thrown instanceof StoreUndoFailedError)
      return store === thrown.store ? "perhaps" : "not-kept";
    if (!(thrown instanceof StoreWriteError) || !thrown.heldBy.includes(store)) return "not-kept";
    return thrown.store === "sqlite" ? "kept" : "perhaps";
  };

/** A store's fault refused with nothing known of the write, given what's known. */
export const withWriting = (error: StoreFaulted, writing: Writing | null): Refused => ({
  success: false,
  error: { ...error, fault: { ...error.fault, writing } },
});
