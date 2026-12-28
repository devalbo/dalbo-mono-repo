import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";
import {
  momentSchema,
  msSchema,
  poolWorkspaceSchema,
  suiteSchema,
  workersSchema,
} from "dalbo-shared-dalbo-folder/rule";
import {
  drawnChanceSchema,
  drawnCountSchema,
  drawnFromSchema,
  drawnMsSchema,
  drawnTimesSchema,
  manySchema,
} from "./draws.contract.ts";

/** slice-031h5: who asks for workers in a simulation: clankers at their work, or a queue from a file. By cl-albo1, 2026-12-28. In `packages/worker-simulator/src/playing/`. */

/** A suite within a queue's file. Numbered, so the file has nobody's ids. */
export const simulatedSuiteIdSchema = counted("a suite of the queue", z.number().int().positive());
/** `long` is one whose fewest is more than one; `typed`, one whose number a person gave. */
export const suiteKindSchema = z.enum(["long", "short", "typed", "whole-scenarios"]);
export type SuiteKind = Inferred<typeof suiteKindSchema>;

/** When it asks: so long after the queue begins, or so long after another has ended, as it starts up (devalbo, 2026-12-28: "a suite should ask when it's starting up, right?"). */
export const startsUpSchema = z.discriminatedUnion("by", [
  z.strictObject({ by: z.literal("time"), atMs: msSchema }),
  z.strictObject({ by: z.literal("after"), suite: simulatedSuiteIdSchema, gapMs: msSchema }),
]);

/** How long it ran, and with how many: what every other number of workers is worked out from. */
export const tookSchema = z.strictObject({ ms: msSchema, workers: workersSchema });

/** How it stood as the queue began: it had so many workers, and had run so long of its `took`; or it had waited so long. They wait in the order they'd asked, so the longest first. */
export const asItBeginsSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("has"), workers: workersSchema, ranMs: msSchema }),
  z.strictObject({ is: z.literal("waits"), waitedMs: msSchema }),
]);

export const simulatedSuiteSchema = z.strictObject({
  id: simulatedSuiteIdSchema,
  kind: suiteKindSchema,
  package: suiteSchema.shape.package,
  tests: suiteSchema.shape.tests,
  workspace: poolWorkspaceSchema,
  workspaceMost: suiteSchema.shape.workspaceMost,
  typed: suiteSchema.shape.typed,
  most: workersSchema,
  least: workersSchema,
  patienceMs: msSchema,
  startsUp: startsUpSchema,
  /** Null for one that asks once the queue has begun, as every made-up one but the case made for this (cl-rp1/862#13). */
  asItBegins: asItBeginsSchema.nullable(),
  /** Null for one that never ends. */
  took: tookSchema.nullable(),
  /** Gave up waiting after so long, as one whose clanker stopped it: null for one that didn't. */
  gaveUpAfterMs: msSchema.nullable(),
  /** What really happened, for a recorded one: null for a made-up one. */
  waitedMs: msSchema.nullable(),
});
export type SimulatedSuite = Inferred<typeof simulatedSuiteSchema>;

/** A queue, whole: from this computer's record, or made up. It has no person, folder, branch or purpose in it, so it can be kept in git. */
export const simulatedQueueSchema = z.strictObject({
  name: defaultBranded("QueueName", z.string().regex(/^[a-z0-9][a-z0-9-]*$/u)).schema(),
  from: z.enum(["made-up", "recorded"]),
  /** When a recorded one's stretch began. */
  began: momentSchema.nullable(),
  suites: z.array(simulatedSuiteSchema).min(1),
});
export type SimulatedQueue = Inferred<typeof simulatedQueueSchema>;

/** One run as a clanker starts it: its suites, each asking by time from the run's start, or after another of the same run. */
export const simulatedRunSchema = z.strictObject({
  suites: z.array(simulatedSuiteSchema).min(1),
});
export type SimulatedRun = Inferred<typeof simulatedRunSchema>;

/** Runs as they were, or made up, one drawn at a time. */
export const drawnRunsSchema = z.strictObject({
  runs: z.array(simulatedRunSchema).min(1),
  from: drawnFromSchema,
});
const clankersSchema = counted("clankers, none or more", z.number().int().nonnegative());
/** A role by its name: no closed set, since a workspace has its own. */
const typeSchema = defaultBranded("ClankerType", z.string().regex(/^[a-z][a-z-]*$/u)).schema();

/**
 * A type of clanker, how many of it, and what its work is (devalbo, 2026-12-28: "maybe we need clanker types as inputs, not just total number of clankers"; "a maintenance clanker is like a coding clanker... and only a landing clanker tries to run landing checks... handoff checks are proportional to number of builder clankers, and a handoff can fail at a rate proportional to "difficulty" of a slice (more difficulty means higher likelihood of handoff failing and having to be reworked)").
 * What's drawn is asked of `Draws`, which these say how to make.
 */
export const clankerTypeSchema = z.discriminatedUnion("work", [
  /** Codes, checks quickly, codes on; then hands its slice off with a check. A builder and a maintenance clanker alike. Quick checks and hand-offs go up with these. */
  z.strictObject({
    work: z.literal("codes"),
    type: typeSchema,
    clankers: clankersSchema,
    quickRuns: drawnRunsSchema,
    handoffRuns: drawnRunsSchema,
    /** Between one quick run and the next: commands chained within seconds, or a while of coding or reviewing, which are one here (devalbo, 2026-12-28). */
    restsMs: drawnMsSchema,
    /** How many times as long every rest over 15 seconds is: 1 as they were, 0.5 for quick checks that come faster. */
    codingTimes: drawnTimesSchema,
    /** Quick runs before each hand-off, and in each rework. */
    quickRunsToHandoff: drawnCountSchema,
    quickRunsInRework: drawnCountSchema,
  }),
  /** Takes what has passed its hand-off, one at a time, and it alone runs landing checks. One that fails is tried again after a rest. */
  z.strictObject({
    work: z.literal("lands"),
    type: typeSchema,
    clankers: clankersSchema,
    landingRuns: drawnRunsSchema,
    restsMs: drawnMsSchema,
    /** Two things, and the second is dearer the longer a check waits (cl-ops1/1183): it fails; or it's stopped part way for a newer head. */
    fails: drawnChanceSchema,
    stopped: drawnChanceSchema,
  }),
  /** Anybody else: rests and runs, as the record has them. */
  z.strictObject({
    work: z.literal("other"),
    type: typeSchema,
    clankers: clankersSchema,
    runs: drawnRunsSchema,
    restsMs: drawnMsSchema,
  }),
]);
export type ClankerTypeAtWork = Inferred<typeof clankerTypeSchema>;

/** How difficult a slice is: the harder, the likelier its hand-off is sent back and worked on again. `slices` is how many were so, against the others'. A slice's own chance is drawn once, and is the same at each of its reworks. */
export const difficultySchema = z.strictObject({
  name: defaultBranded("DifficultyName", z.string().regex(/^[a-z][a-z-]*$/u)).schema(),
  slices: manySchema.min(1),
  sentBack: drawnChanceSchema,
  /** How many are so. */
  from: drawnFromSchema,
});
export type Difficulty = Inferred<typeof difficultySchema>;

/**
 * What everybody but the lander does while a landing's check runs: `asks` as ever, or `holds-back` and starts nothing for its first `forMs`, or for all of it where that's null. **What we do today is the first 3 minutes,**
 * by a file that says so (cl-ops1/1189#5). It can turn a hunch round, so where more are given, each is played (cl-rv1/928#5).
 */
export const whileLandingSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("asks") }),
  z.strictObject({ is: z.literal("holds-back"), forMs: msSchema.min(1).nullable() }),
]);
export type WhileLanding = Inferred<typeof whileLandingSchema>;

/** Who's at work, and on what. Each waits till all of its run has ended before it goes on, so one that's held up asks later, as in life. **After `forMs` nobody starts a run, and every one that's started is played to its end,** so no long wait is cut off and left out. */
export const crewSchema = z.strictObject({
  forMs: msSchema.min(1),
  whileLanding: z.array(whileLandingSchema).min(1),
  difficulties: z.array(difficultySchema).min(1),
  types: z
    .array(clankerTypeSchema)
    .min(1)
    .refine((types) => new Set(types.map(({ type }) => type)).size === types.length, {
      error: "a type of clanker is there twice",
    })
    .refine((types) => types.some(({ clankers }) => clankers > 0), { error: "nobody is at work" }),
});
export type Crew = Inferred<typeof crewSchema>;

/** Who asks: a crew, which is the usual, or one queue as it was or as it's made up. */
export const askersSchema = z.discriminatedUnion("by", [
  z.strictObject({ by: z.literal("crew"), crew: crewSchema }),
  z.strictObject({ by: z.literal("queue"), queue: simulatedQueueSchema }),
]);
export type Askers = Inferred<typeof askersSchema>;

/** How much the same suite's time varies, for suites that usually take under `underMs`, null for the longest (devalbo, 2026-12-28: "yes, use real data to help inform the variance"). */
export const varianceSchema = z.strictObject({
  underMs: msSchema.min(1).nullable(),
  times: drawnTimesSchema,
});
export type Variance = Inferred<typeof varianceSchema>;
