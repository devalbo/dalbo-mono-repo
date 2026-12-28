import { counted, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { workersSchema } from "#src/machine.contract.ts";
import type { suiteSchema } from "#src/sharedRecord.contract.ts";

/** slice-031h5: what a suite asks for as it waits, real or simulated. By cl-albo1, 2026-12-28. In `packages/shared-dalbo-folder/src/decide/`, beside `workersFor`, since real suites ask by it and none may load the simulator (cl-vk7/757#1). */

export const msSchema = counted("milliseconds, whole", z.number().int().nonnegative());
export type Ms = Inferred<typeof msSchema>;
/** What a waiting suite asks for as time goes. `hold-out`: all it may have till its patience ends, as today. `half-after`: all, then half. `halving`: half again at each step. */
export const askingShapeSchema = z.enum(["half-after", "halving", "hold-out"]);
export type AskingShape = Inferred<typeof askingShapeSchema>;

/** What others keep free for a suite that's ahead: its fewest, as today, or what it asks for now. */
export const keptForItSchema = z.enum(["its-least", "what-it-asks"]);

/**
 * How suites ask. `hold-out` goes by a suite's patience and not by `stepMs`. **Half is of what it wanted, before any most:** with a most of 9, one that wanted 13 asks for 9, and then for 7.
 * A number somebody typed is held to the most too. **`what-it-asks` can be tried here before it can be built:** under `hold-out`, those behind would have to know a suite's patience, which its row
 * in the record doesn't have.
 *
 * Today's is `hold-out`, `its-least`, and no most. */
export const askingRuleSchema = z.strictObject({
  shape: askingShapeSchema,
  stepMs: msSchema.min(1),
  /** The most any one suite may have: null for as many as there are. */
  maxWorkersPerSuite: workersSchema.nullable(),
  kept: keptForItSchema,
});
export type AskingRule = Inferred<typeof askingRuleSchema>;

export const asksNowSchema = z.strictObject({
  /** The most it takes, the fewest it starts with now, and what those behind keep for it. */
  most: workersSchema,
  need: workersSchema,
  kept: workersSchema,
});
export type AsksNow = Inferred<typeof asksNowSchema>;

/** How long a long suite waits for all it wants, by its usual time: a tenth. **Moved here from `dalbo-vitest-preset`,** whose `askedBy` calls it for a long suite and gives any other none, as it does today. */
export type PatienceOfLong = (usualMs: Ms) => Ms;

/**
 * The patience a recorded suite had, which its row hasn't. None where its number was typed, where it would start with one, or where its usual time wasn't known: a short suite and a part of one have a usual time in their rows and
 * never had patience, 710 of this computer's by 2026-12-28 (cl-vk7/769#2). Else `PatienceOfLong`. **Not for real suites:** a repo may set the fewest for a long suite to one, which this would take for short.
 */
export type PatienceAsRecorded = (
  suite: Pick<Inferred<typeof suiteSchema>, "typed" | "least" | "usualSeconds">,
) => Ms;

/**
 * What a suite asks for once it has waited so long: **the one place that says it,** taken out of `suiteStarting.ts`, where it's a line of `triedAt`. A real suite and a simulated one
 * both ask by this, and are both answered by `workersFor`, which has the last word. `waitedMs` is its looks times a second, never the clock, which would count a computer's sleep; patience is over at the very ms. Real ones ask by today's rule till slice-031h4.
 */
export type AskingNow = (
  suite: Pick<Inferred<typeof suiteSchema>, "most" | "least" | "typed">,
  waited: { readonly waitedMs: Ms; readonly patienceMs: Ms },
  rule: AskingRule,
) => AsksNow;
