import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { workersSchema } from "#src/machine.contract.ts";
import type { SuiteStarting } from "#src/sharedDalboFolder.contract.ts";

/**
 * slice-031h4: what a suite asks for as it waits. By cl-albo1, 2026-12-28. In `packages/shared-dalbo-folder/src/decide/`, beside `workersFor`, which answers it
 * and isn't changed: that's format 1's rule for good. slice-031h5's `askingRule` is this with its shapes, and is built over it.
 */

/**
 * The most one suite may have where `pool.maxWorkersPerSuite` isn't set: this share of the pool, rounded down, one at the least. 9 of 13, which devalbo set
 * (2026-12-28: "cap any single suite at 9 workers"); a share, since 9 of 30 would leave 21 free (cl-rp1/879).
 */
export const PERCENT_PER_SUITE_UNSET = 70;

const msSchema = counted("milliseconds, whole", z.number().int().nonnegative());

export const waitedSoFarSchema = z.strictObject({
  /** Its looks, times a second. Never the clock, which would count a computer's sleep. */
  waitedMs: msSchema,
  /** How long it waits before its least will do: a tenth of its usual time for a long suite, and none for any other, as now. */
  patienceMs: msSchema,
});
export type WaitedSoFar = Inferred<typeof waitedSoFarSchema>;
/**
 * How long it holds out for all it may have, before half will do. By 26 landings played again: half at once was done no sooner, and halving each minute, down to 4, ran 9 of them with
 * under 7 workers, which takes a landing far longer.
 */
export const HALF_AFTER_MS: WaitedSoFar["waitedMs"] = 180_000;

export const asksNowSchema = z.strictObject({
  /** The most it takes. */
  most: workersSchema,
  /** The fewest it starts with now, **and what those behind keep for it:** written in its row as `least`, so none is kept that it would refuse. */
  need: workersSchema,
});
export type AsksNow = Inferred<typeof asksNowSchema>;

/**
 * **All** is what it wants, held to the most. **Half** is of what it wants, rounded up, and not of the most: one that wants 13 asks for 9, then 7. Never under its
 * least, nor over all.
 *
 * - It needs all till `HALF_AFTER_MS`, then half, and its least once its patience is over, whichever comes first; each at the very millisecond.
 * - With no patience, its least from the start, as now.
 * - A number somebody typed is needed whole, however long it waits. One over the most never gets here: it's refused as it asks.
 *
 * **`wants` is what the suite asked for as it began, and never its row,** whose `least` is written over with `need` as it waits: worked out from there, it would
 * never come down.
 */
export type AskingNow = (
  wants: Pick<SuiteStarting, "most" | "least" | "typed">,
  waited: WaitedSoFar,
  maxWorkersPerSuite: SuiteStarting["most"],
) => AsksNow;
