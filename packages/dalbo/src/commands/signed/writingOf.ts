import { counted } from "dalbo-brands";
import type { FactTypeName, HeldStore } from "dalbo-facts";
import type { WriteFailed } from "dalbo-store-interface";
import { z } from "zod";
import type { Refused, StoreFaulted } from "#src/commands/result.ts";
import type { Writing } from "#src/recording/trouble/storeFault.contract.ts";

/** What was being written when a store failed, and which stores have it (slice-033d2, Design 2). */

type Has = Writing["stores"][number]["has"];
/** Whether a store has what was being written. */
export type HasIt = (store: HeldStore) => Has;

const manySchema = counted("rows", z.int().positive());

/** Rows of `types`, by kind, on their way to `stores`; null where there are none, or nowhere for them to go. */
const writingTo = (types: readonly FactTypeName[], stores: Writing["stores"]): Writing | null => {
  const rows = [...Map.groupBy(types, (type) => type)].map(([type, each]) => ({
    type,
    many: manySchema.parse(each.length),
  }));
  return rows.length === 0 || stores.length === 0 ? null : { rows, stores };
};

/** Rows of `types`, one for each, on their way to `into`, which names a store once for each row it's to be given. */
export const writingOf = (
  types: readonly FactTypeName[],
  into: readonly HeldStore[],
  has: HasIt,
): Writing | null =>
  writingTo(
    types,
    [...Map.groupBy(into, (store) => store)].map(([store, its]) => ({
      store,
      lacked: manySchema.parse(its.length),
      has: has(store),
    })),
  );

/** Rows of `types`, each of them for every store of `left`, as every write's are but `facts copy`'s: null where there are none. */
export const writtenTo = (
  types: readonly FactTypeName[],
  left: WriteFailed["left"],
): Writing | null => {
  if (types.length === 0) return null;
  const lacked = manySchema.parse(types.length);
  return writingTo(
    types,
    left.map(({ store, has }) => ({ store: store.shown, lacked, has })),
  );
};

/** A store's fault refused with nothing known of the write, given what's known. */
export const withWriting = (error: StoreFaulted, writing: Writing | null): Refused => ({
  success: false,
  error: { ...error, fault: { ...error.fault, writing } },
});
