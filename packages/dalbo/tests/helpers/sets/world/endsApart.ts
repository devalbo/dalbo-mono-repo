import type { RowCount, StoreSet } from "#tests/helpers/sets/sets.contract.ts";

/**
 * How a scenario that means its stores to end apart says so, by its step and never by its name in a
 * list (slice-031d).
 */
export class EndsApart {
  /** The rows one store alone holds as the scenario ends: which store, and how many. */
  putIn: { readonly store: Exclude<StoreSet, "all-together">; readonly left: RowCount } | null =
    null;
  /** A store broken by hand: the rows aren't looked at. */
  broken = false;
}
