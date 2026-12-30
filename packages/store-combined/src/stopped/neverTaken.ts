import { type FactSchemas, StoreWriteError } from "dalbo-facts";
import type { RowToTake, SaysOfItself, SaysWhatItNeverTakes } from "dalbo-store-interface";
import { nameOf } from "#src/parts.ts";

/** A store that says what it never takes, and its name; null for one there isn't. */
type SaysNever<S extends FactSchemas<S>> = (SaysWhatItNeverTakes<S> & SaysOfItself) | null;

/**
 * What a store would never take is refused before the write is noted or any store has it (slice-062g, Design 5): stopped after another had
 * it, nobody could finish it. In the words the store refuses it by, held by none.
 */
export const refuseNeverTaken = <S extends FactSchemas<S>>(
  stores: readonly SaysNever<S>[],
  rows: readonly RowToTake<S>[],
): Promise<void> => {
  const [first] = stores.flatMap((store) => {
    const never = store?.neverTakes(rows) ?? null;
    return store === null || never === null ? [] : [new StoreWriteError(nameOf(store), never, [])];
  });
  return first === undefined ? Promise.resolve() : Promise.reject(first);
};
