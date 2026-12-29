import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031i: where a scenario's time went, put together and kept. By cl-albo1, 2026-12-28. In `packages/vitest-preset/src/scenarioTimes/`. It knows nothing of dalbo: a repo's own tests say what
 * their commands' parts were.
 */

/** Whole ms: parts are rounded so that they still come to the whole. */
export const partMsSchema = counted("ms of a scenario", z.int().nonnegative());
export const startsSchema = counted(
  "times a scenario started the command it tests",
  z.int().nonnegative(),
);

/** From the root, as `docs/dalbo/features/start.feature`. */
export const featurePathSchema = defaultBranded(
  "TimedFeature",
  z.string().regex(/^(?!\/).+\.feature$/u),
).schema();
/** Its `@test-id` and its example's words, as `START-04 (a folder that's there)`, never the example's number; its title without its tags where it has no id. With the feature and the set, one scenario. */
export const scenarioKnownBySchema = defaultBranded("TimedScenario", z.string().min(1)).schema();
/** The Vitest project it ran in, as `scenarios-on-evolu-store`: the set of stores. */
export const ranInSchema = defaultBranded("TimedProject", z.string().min(1)).schema();
export const atCommitSchema = defaultBranded(
  "TimedCommit",
  z.string().regex(/^[0-9a-f]{40}$/u),
).schema();

/**
 * One stretch of a scenario. **From `waitingForLocks` to `notTold`, no two at once, and they come to `ms`.** Two commands at once share it by the order here, the first having it before the second. `notTold`
 * is what no part has: said, and never spread over the others.
 */
export const stretchSchema = z.strictObject({
  ms: partMsSchema,
  waitingForLocks: partMsSchema,
  inPrograms: partMsSchema,
  inStores: partMsSchema,
  ownWork: partMsSchema,
  starting: partMsSchema,
  ending: partMsSchema,
  /** A command that was killed, or a program that isn't dalbo's, and so said nothing of itself. */
  notSaid: partMsSchema,
  /** The step's own work, with no command going. */
  testsOwn: partMsSchema,
  notTold: partMsSchema,
  starts: startsSchema,
  /** Beside the parts, of the commands' own time: what they had a core for, and what they wanted one for. */
  hadCore: partMsSchema,
  wantedCore: partMsSchema,
});
export type Stretch = Inferred<typeof stretchSchema>;

/** One scenario on one set of stores. `settingUp` is till its first `When`, and all of one with none; `lookedAt`, what's compared after its last step; `clearingAway`, the rest. */
export const scenarioTimedSchema = z.strictObject({
  feature: featurePathSchema,
  scenario: scenarioKnownBySchema,
  ranIn: ranInSchema,
  /** A step held a dalbo on purpose while a later one worked: its time is the hold's. */
  heldOnPurpose: z.boolean(),
  settingUp: stretchSchema,
  tested: stretchSchema,
  lookedAt: stretchSchema,
  clearingAway: stretchSchema,
});
export type ScenarioTimed = Inferred<typeof scenarioTimedSchema>;

/** The command's name with no value it was given, as `init`, `facts copy`, or another program's of dalbo's, as `scrub-check`. The tests that start it say it. */
export const commandNamedSchema = defaultBranded("TimedCommandName", z.string().min(1)).schema();
/** A step's words as its feature has them, each value in quotes as `"…"` and each number as `N`: so one step given other values is the same one. */
export const stepWordsSchema = defaultBranded("TimedStep", z.string().min(1)).schema();
export const timesRunSchema = counted("times it ran", z.int().nonnegative());

/** One command over every scenario of the run. **Each run's whole time, start to gone, so two at once are both in it:** these aren't parts, and don't come to the scenarios' time. */
export const commandTotalSchema = z.strictObject({
  command: commandNamedSchema,
  times: timesRunSchema,
  ms: partMsSchema,
  /** Of those, the ones begun in a scenario's setting up. */
  inSettingUp: z.strictObject({ times: timesRunSchema, ms: partMsSchema }),
});
/** One step over every scenario of the run, from its beginning to the next one's, or to the scenario's end. */
export const stepTotalSchema = z.strictObject({
  step: stepWordsSchema,
  times: timesRunSchema,
  ms: partMsSchema,
});

/** The computer's load over a minute, as `uptime` has it. */
export const loadSchema = counted("load", z.number().nonnegative());
export const workersSchema = counted("workers a run had", z.int().positive());

/**
 * `scenario-times.json`, in `historic/scenario-times/<commit>/`: every scenario of a whole run, kept for each landing, so any two can be compared. The folder is its own, since
 * `counts:trend` refuses one with a file in it that isn't a check's. In the file each scenario is a list, its names once at the top; this is what it's read into.
 */
export const landingTimesSchema = z.strictObject({
  commit: atCommitSchema,
  scenarios: z.array(scenarioTimedSchema),
  /** Loading each feature's file and its steps, once a set of stores: in no scenario. */
  loading: partMsSchema,
  /** How busy the computer was, and how many scenarios it ran at once: a time is read beside them. */
  ranWith: z.strictObject({
    loadAsItBegan: loadSchema,
    loadAsItEnded: loadSchema,
    workers: workersSchema,
  }),
  /** Each once, by name. */
  commands: z.array(commandTotalSchema),
  steps: z.array(stepTotalSchema),
});
export type LandingTimes = Inferred<typeof landingTimesSchema>;

const oneSchema = {
  feature: featurePathSchema,
  scenario: scenarioKnownBySchema,
  ranIn: ranInSchema,
};
/** What differs of a scenario beside an earlier run's. **No time is told of one:** the times are kept, and nobody is told that a scenario is slow. */
export const toldOfScenarioSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("more-starts"),
    ...oneSchema,
    starts: startsSchema,
    were: startsSchema,
  }),
  z.strictObject({ is: z.literal("new"), ...oneSchema }),
  z.strictObject({ is: z.literal("gone"), ...oneSchema }),
]);
export type ToldOfScenario = Inferred<typeof toldOfScenarioSchema>;

/** Two landings beside each other. `timesAsLong` is the middle one of every scenario's time over its earlier, said with both runs' loads. */
export const comparedSchema = z.strictObject({
  told: z.array(toldOfScenarioSchema),
  timesAsLong: counted("times as long", z.number().positive()),
});
export type Compared = Inferred<typeof comparedSchema>;
export type Compare = (now: LandingTimes, was: LandingTimes) => Compared;
