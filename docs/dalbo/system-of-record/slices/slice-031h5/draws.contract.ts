import { counted, type Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { momentSchema, type Ms, msSchema } from "dalbo-shared-dalbo-folder/rule";
import type { SimulatedRun } from "./whoAsks.contract.ts";

/**
 * slice-031h5: how a simulation's numbers are drawn. By cl-albo1, 2026-12-28. In `packages/worker-simulator/src/playing/`.
 *
 * **What plays asks `Draws` a question, and never has a rate** (devalbo, 2026-12-28: "anytime we use a percentage, that should really draw from a distribution"; "use a function/method to do the draw... it's a quick hack to use a number for a return value, but it can be ratcheted up to a better method without impacting the caller itself"). So a number may be fixed to begin with, and be the record's
 * own later, and nothing that asks is changed.
 */

export const manySchema = counted("how many, none or more", z.number().int().nonnegative());
export type Many = Inferred<typeof manySchema>;
/** A part of a whole, from 0 to 1. */
export const shareSchema = counted("a share, 0 to 1", z.number().min(0).max(1));

export type Share = Inferred<typeof shareSchema>;
export const timesSchema = counted("times as long", z.number().positive().max(20));
export type Times = Inferred<typeof timesSchema>;

/** Where a number is from (devalbo, the same day: "all of these gaps/timing should be able to be drawn from real data (at least once it exists)"): the record, and how many of what since when; or a guess, and what would have to be kept for it to be drawn. */
export const drawnFromSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("recorded"), many: manySchema.min(1), since: momentSchema }),
  z.strictObject({ is: z.literal("guess"), tillKept: shownWordsSchema }),
]);
export type DrawnFrom = Inferred<typeof drawnFromSchema>;

/** A number: always the same, which is where one may start; as the record has them, one at a time; or evenly between two. */
export const drawnCountSchema = z.strictObject({
  how: z.discriminatedUnion("by", [
    z.strictObject({ by: z.literal("fixed"), value: manySchema }),
    z.strictObject({ by: z.literal("recorded"), values: z.array(manySchema).min(1) }),
    z.strictObject({ by: z.literal("evenly"), from: manySchema, to: manySchema }),
  ]),
  from: drawnFromSchema,
});
/** The same, in ms. */
export const drawnMsSchema = z.strictObject({
  how: z.discriminatedUnion("by", [
    z.strictObject({ by: z.literal("fixed"), value: msSchema }),
    z.strictObject({ by: z.literal("recorded"), values: z.array(msSchema).min(1) }),
    z.strictObject({ by: z.literal("evenly"), from: msSchema, to: msSchema }),
  ]),
  from: drawnFromSchema,
});
/** How likely: `counts`, it happened so many times of so many, and the chance is drawn from what those allow, a Beta of each `+ 1`. 60 of 197 is narrow; a guess is as few as it's worth, 6 of 20, and wide. */
export const drawnChanceSchema = z.strictObject({
  how: z.discriminatedUnion("by", [
    z.strictObject({ by: z.literal("fixed"), value: shareSchema }),
    z
      .strictObject({ by: z.literal("counts"), happened: manySchema, outOf: manySchema.min(1) })
      .refine(({ happened, outOf }) => happened <= outOf, {
        error: "it happened more times than there were",
      }),
  ]),
  from: drawnFromSchema,
});
/** Times as long or as short: always the same; or about 1, two in three within `twoInThree` times over or under. */
export const drawnTimesSchema = z.strictObject({
  how: z.discriminatedUnion("by", [
    z.strictObject({ by: z.literal("fixed"), value: timesSchema }),
    z.strictObject({ by: z.literal("spread"), twoInThree: timesSchema.min(1) }),
  ]),
  from: drawnFromSchema,
});

/**
 * Whose draw it is: the time over, the clanker, and which of theirs, their fifth run or their second slice, and which try of it. **Never the order it's asked in,** so every policy is given the same days: one that holds up one
 * clanker leaves the others' draws as they were (cl-rv1/928#2, cl-rp1/845#10).
 */
export interface Turn {
  readonly repeat: Many;
  readonly clanker: Many;
  readonly nth: Many;
  readonly attempt: Many;
  /** Which suite of that run, or of the queue, from 0: each has a draw of its own, or a slow run would be slow in every suite (cl-rv1/934#1). Null where it isn't a suite that's asked about. */
  readonly suite: Many | null;
}
/** How a landing check ends; `stopped` is part way, at any point of it, for a newer head, and it begins again. */
export type LandingEnds =
  | { readonly is: "passes" }
  | { readonly is: "fails" }
  | { readonly is: "stopped"; readonly after: Share };

/** All that's left to chance, a question each. The same turn has the same answer, whatever was asked before it. A test gives its own. */
export interface Draws {
  readonly run: (turn: Turn, kind: "handoff" | "landing" | "other" | "quick") => SimulatedRun;
  /** One list for each type of clanker, whatever their last run was. */
  readonly restMs: (turn: Turn) => Ms;
  readonly quickRunsToHandoff: (turn: Turn) => Many;
  readonly quickRunsInRework: (turn: Turn) => Many;
  /** By the slice's own difficulty, drawn once for it. */
  readonly isSentBack: (turn: Turn) => boolean;
  readonly landingEnds: (turn: Turn) => LandingEnds;
  /** How many times its usual a suite takes, by how long that is. */
  readonly timesUsual: (turn: Turn, usual: Ms) => Times;
  readonly movedByMs: (turn: Turn) => Ms;
}
