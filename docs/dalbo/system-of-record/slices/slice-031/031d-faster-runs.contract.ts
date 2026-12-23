import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031d's contract, as code: which store sets a scenario runs on, in an ordinary check and in a
 * whole one, and the rows compared after each scenario on all together. Its meanings are in
 * 031d-faster-runs.contract.md. `StoreSetup` is slice-031f's, imported from the preset once that's built.
 */

/** Each set the scenarios run on, a Vitest project each; `all-together` is `parity` until this slice. */
const storeSets = z.enum(["sqlite", "evolu", "jsonl-fs", "all-together"]);
export const storeSetSchema = storeSets.brand("StoreSet");
export type StoreSet = Inferred<typeof storeSetSchema>;

/** How a run is made: `DALBO_TEST_RUN`, read by every kind's config; `check` is ordinary, the others whole. */
export const testRunSchema = z.enum(["check", "whole", "daily"]).brand("TestRun");
export type TestRun = Inferred<typeof testRunSchema>;

/** slice-031f's `store-setup` values (its Design 3b). */
export const storeSetupSchema = z
  .enum([
    "any",
    "each",
    "all-together",
    "sqlite-and-evolu",
    "with-sqlite",
    "with-evolu",
    "with-json",
    "without-json",
    "folder-lock",
    "single",
    "sqlite-only",
    "evolu-only",
    "json-only",
    "none",
  ])
  .brand("StoreSetup");
export type StoreSetup = Inferred<typeof storeSetupSchema>;

/** The sets a scenario runs on, by the contract's table: pure, never empty. */
export type SetsFor = (setup: StoreSetup, run: TestRun) => ReadonlySet<StoreSet>;

/** A fact's id, and its row as each store gives it, its keys in order; null where that store hasn't it. */
export const rowDifferenceSchema = z.object({
  id: z.string().brand("DifferingFactId"),
  rows: z.record(storeSets.exclude(["all-together"]), z.string().brand("RowText").nullable()),
});
export type RowDifference = Inferred<typeof rowDifferenceSchema>;

/** How many rows. */
export const rowCountSchema = z.int().nonnegative().brand("RowCount");
export type RowCount = Inferred<typeof rowCountSchema>;

/** What the comparison found: every row alike, some not, or not looked at, and why. */
export const rowsComparedSchema = z.discriminatedUnion("is", [
  z.object({ is: z.literal("alike"), rows: rowCountSchema }),
  z.object({ is: z.literal("differ"), differences: z.array(rowDifferenceSchema).min(1) }),
  z.object({
    is: z.literal("not-looked-at"),
    why: z.enum(["not-all-together", "not-current", "broken-by-hand"]),
  }),
]);
export type RowsCompared = Inferred<typeof rowsComparedSchema>;

/** What the steps add to `Scenario`: a set-up that means the stores to end apart says so, and how. */
export interface EndsApart {
  /** Rows were written to this store alone, by hand: how many it alone holds as the scenario ends. */
  readonly rowsPutIn: (store: Exclude<StoreSet, "all-together">, left: RowCount) => void;
  /** A store was broken by hand: the rows aren't looked at. */
  readonly brokenByHand: () => void;
}
