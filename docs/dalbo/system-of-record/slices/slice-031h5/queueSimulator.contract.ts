import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { askingRuleSchema, msSchema, workersSchema } from "dalbo-shared-dalbo-folder/rule";
import { type Draws, manySchema, shareSchema } from "./draws.contract.ts";
import {
  askersSchema,
  suiteKindSchema,
  varianceSchema,
  whileLandingSchema,
} from "./whoAsks.contract.ts";

/**
 * slice-031h5: the queue for workers, played again from a file. By cl-albo1, 2026-12-28. In `packages/worker-simulator/src/playing/`, a package of its own
 * (devalbo, 2026-12-28: "we should be keeping simulator in its own code area"), so no suite can load it. **Inputs and a seed, then what's measured, then what's made of it, each apart** (devalbo, 2026-12-28).
 */

/**
 * A guess at how a suite's time goes by its workers: `took × (its workers then ÷ its workers now) ^ power`. 0 is as long whatever it has; 1, half as long with twice. **A power for each kind,** since a
 * policy takes workers from one kind to give to another, and is worth what they differ by. A guess is one number a kind and no draw: each is played whole, so that a verdict that turns on one says so.
 */
export const timeGuessSchema = z.strictObject({
  name: defaultBranded("TimeGuessName", z.string().regex(/^[^\n]{1,60}$/u)).schema(),
  powers: z.record(suiteKindSchema, shareSchema),
});
export type TimeGuess = Inferred<typeof timeGuessSchema>;

/** What's measured: a kind of suite, or a run from its first asking to its last end. `landing` is a landing's check, `handoff` a hand-off's, and `quick-run` a coder's own. */
export const measuredOfSchema = z.enum([
  "handoff",
  "landing",
  "long",
  "quick-run",
  "short",
  "typed",
  "whole-scenarios",
]);
export type MeasuredOf = Inferred<typeof measuredOfSchema>;
/** Which number of them all. */
export const atSchema = z.enum(["average", "middle", "worst", "worst-tenth"]);
/** `idle-workers`: minutes that workers stood free while somebody waited (devalbo, 2026-12-28: "clankers not clanking is a smell"). */
/** Each with the least that's a difference worth having, more than none, since two that do the same would else be both better and worse (cl-rp1/845#8). **`slices-landed` is what it's all for,** and is for a crew alone. */
export const comparesSchema = z.discriminatedUnion("by", [
  z.strictObject({
    by: z.literal("waited"),
    of: measuredOfSchema,
    at: atSchema,
    atLeastMs: msSchema.min(1),
  }),
  z.strictObject({
    by: z.literal("done"),
    of: measuredOfSchema,
    at: atSchema,
    atLeastMs: msSchema.min(1),
  }),
  z.strictObject({ by: z.literal("idle-workers"), atLeastMs: msSchema.min(1) }),
  z.strictObject({
    by: z.literal("slices-landed"),
    atLeastSlices: counted("slices", z.number().positive()),
  }),
]);

export const seedSchema = counted("a seed", z.number().int().nonnegative());
export const policySchema = z.strictObject({
  name: defaultBranded("PolicyName", z.string().regex(/^[^\n]{1,60}$/u)).schema(),
  rule: askingRuleSchema,
});
export type Policy = Inferred<typeof policySchema>;

/** What somebody thinks, in a form that can come out wrong (devalbo, 2026-12-28: the simulator is "to help confirm/refute hunches"). */
export const hunchSchema = z.strictObject({
  says: defaultBranded("HunchWords", z.string().regex(/^[^\n]{1,200}$/u)).schema(),
  better: policySchema.shape.name,
  than: policySchema.shape.name,
  compares: comparesSchema,
});
export type Hunch = Inferred<typeof hunchSchema>;

const OF_A_CREW: ReadonlySet<MeasuredOf> = new Set(["handoff", "landing", "quick-run"]);
const isOfACrew = ({ compares }: Hunch): boolean =>
  compares.by === "slices-landed" || ("of" in compares && OF_A_CREW.has(compares.of));

/** All that a simulation turns on. The same one gives the same measurements, to the letter. */
export const simulationInputSchema = z
  .strictObject({
    /** This computer's, or any other's. */
    workersInAll: workersSchema,
    askers: askersSchema,
    /** From the shortest suites to the longest. */
    varies: z.array(varianceSchema).min(1),
    policies: z.array(policySchema).min(1),
    hunches: z.array(hunchSchema).min(1),
    timeGuesses: z.array(timeGuessSchema).min(1),
    seed: seedSchema,
    /** How many times over, each with its own draws by the seed; and by how much each asking of a queue is moved at most. */
    repeats: counted("times over", z.number().int().positive()),
    movedByMs: msSchema,
  })
  .refine(
    ({ policies, hunches }) => {
      const names = new Set(policies.map(({ name }) => name));
      return hunches.every(({ better, than }) => names.has(better) && names.has(than));
    },
    { error: "a hunch names a policy that isn't among the policies" },
  )
  .refine(
    ({ askers, hunches }) => askers.by === "crew" || !hunches.some((hunch) => isOfACrew(hunch)),
    {
      error:
        "a landing, a hand-off, a quick run and slices landed are asked of a crew: a queue's suites don't say their run",
    },
  );
export type SimulationInput = Inferred<typeof simulationInputSchema>;

export const spreadSchema = z.strictObject({
  average: msSchema,
  middle: msSchema,
  worstTenth: msSchema,
  worst: msSchema,
});
const changeMsSchema = counted("milliseconds, whole, either way", z.number().int());

/** One policy, by one guess, one time over. */
export const measuredSchema = z.strictObject({
  policy: policySchema.shape.name,
  timeGuess: timeGuessSchema.shape.name,
  repeat: manySchema,
  /** Null for a queue. */
  whileLanding: whileLandingSchema.nullable(),
  /** Worker-milliseconds free while a suite waited. */
  idleWorkerMs: msSchema,
  /** What the crew got done; null for a queue. The spawn rate of quick runs is its first line. */
  work: z
    .strictObject({
      quickRunsAnHour: counted("runs an hour", z.number().nonnegative()),
      handoffs: manySchema,
      sentBack: manySchema,
      landed: manySchema,
      waitingToLand: manySchema,
    })
    .nullable(),
  of: z.array(
    z.strictObject({
      of: measuredOfSchema,
      many: manySchema,
      waited: spreadSchema,
      /** From asking till it ended. */
      done: spreadSchema,
      /** Those that nothing could start, when nothing more could happen: in none of the spreads, so a verdict looks at them by themselves. */
      neverStarted: manySchema,
    }),
  ),
});
export type Measured = Inferred<typeof measuredSchema>;

/** A recorded queue by today's rule, beside what happened: shown, so a reader sees it isn't nonsense. **Nothing is decided by it,** and there's no nearness to reach. */
export const besideRecordSchema = z.strictObject({
  timeGuess: timeGuessSchema.shape.name,
  of: measuredOfSchema,
  waitedMs: msSchema,
  saidMs: msSchema,
});
export type BesideRecord = Inferred<typeof besideRecordSchema>;

/** Which is said when: the plan's table, Design 7. */
export const verdictSchema = z.enum([
  "cannot-say",
  "confirmed",
  "depends",
  "no-difference",
  "refuted",
]);
export const assessmentSchema = z.strictObject({
  hunch: hunchSchema,
  verdict: verdictSchema,
  byGuess: z
    .array(
      z.strictObject({
        timeGuess: timeGuessSchema.shape.name,
        whileLanding: whileLandingSchema.nullable(),
        /** Of the times over, those with fewer slices landed, or fewer started of what it's about: one that holds people up has fewer waits, and so better ones (cl-rv1/928#1). */
        fewerIn: manySchema,
        /** Of the times over, those it was better in by the hunch's least or more, and those it was worse in by as much. */
        betterIn: manySchema,
        worseIn: manySchema,
        /** In what the hunch compares: ms, or slices. */
        betterBy: counted("ms or slices, either way", z.number()),
        moreNeverStarted: changeMsSchema,
      }),
    )
    .min(1),
  /** What everybody else gains or pays by it, on average over the guesses, waiting: under none where they wait less. */
  others: z.array(z.strictObject({ of: measuredOfSchema, waitsMoreByMs: changeMsSchema })),
});
export type Assessment = Inferred<typeof assessmentSchema>;

export const simulationReportSchema = z.strictObject({
  input: simulationInputSchema,
  measured: z.array(measuredSchema),
  /** Null for a made-up queue. */
  besideRecord: z.array(besideRecordSchema).nullable(),
  assessment: z.array(assessmentSchema),
});
export type SimulationReport = Inferred<typeof simulationReportSchema>;

/** `Draws` as the input says them, by its seed: `drawsBy`. */
export type DrawsBy = (input: SimulationInput) => Draws;
/** Plays it. No clock, no chance but `draws`', and nothing read. */
export type Simulated = (input: SimulationInput, draws: Draws) => readonly Measured[];
/** From the hunches and the measurements alone, so it can be made again from a report that's kept. */
export type Assessed = (
  hunches: readonly Hunch[],
  measured: readonly Measured[],
) => readonly Assessment[];
