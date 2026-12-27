import type { Inferred } from "dalbo-brands";
import { TAG_GROUPS, type TestRun } from "dalbo-vitest-preset";
import { z } from "zod";

/**
 * slice-031d's contract, as code: which store sets a scenario runs on, in an ordinary check and in a
 * whole one, and the rows compared after each scenario on all the stores together.
 */

/** Each set the scenarios run on, a Vitest project each. */
export const STORE_SETS = ["sqlite", "evolu", "jsonl-fs", "all-together"] as const;
export const storeSetSchema = z.enum(STORE_SETS);
export type StoreSet = Inferred<typeof storeSetSchema>;

/** `store-setup`'s values, slice-031f's. */
export const storeSetupSchema = TAG_GROUPS["store-setup"];
export type StoreSetup = Inferred<typeof storeSetupSchema>;

/** The sets a scenario runs on, by the contract's table: pure, never empty. */
export type SetsFor = (setup: StoreSetup, run: TestRun) => ReadonlySet<StoreSet>;

/** A fact's id, and its row as each store gives it, its keys in order; null where that store hasn't it. */
export const rowDifferenceSchema = z.object({
  id: z.string().brand("DifferingFactId"),
  rows: z.record(storeSetSchema.exclude(["all-together"]), z.string().brand("RowText").nullable()),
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
