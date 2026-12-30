import { counted, defaultBranded, type Inferred, shownWordsSchema } from "dalbo-brands";
import { z } from "zod";
import { testNameSchema } from "#src/expected/writtenOff.contract.ts";
import { type reportLineSchema, testFileSchema, testTagSchema } from "#src/tags/tags.contract.ts";

/**
 * slice-040b: a test is expected to pass, and a skip is a state of its own, written beside the test where a reader sees it. By cl-albo1,
 * 2026-12-30. In `packages/vitest-preset/src/expected/`, beside `writtenOff.contract.ts`, which refuses one skipped where it's written with no tag.
 */

/**
 * A Vitest project's name, as "scenarios-on-evolu-store". Every project has one (devalbo, 2026-12-30T14:48:23.956Z: "i don't think an unnamed test project should be valid"). Vitest gives "" for
 * one that has none, or its place in the run's list of projects, as "0", so a name of digits alone is taken as none too (cl-rp1/1052). A run with such a project fails, whatever its tests did, with a line for each of its files: `  <file>: its project has no name: give its config one`.
 */
export const projectNameSchema = defaultBranded(
  "TestProjectName",
  z.string().regex(/\D/u),
).schema();

export const testInRunSchema = z.strictObject({
  project: projectNameSchema,
  file: testFileSchema,
  test: testNameSchema,
  tags: z.array(testTagSchema),
});
export type TestInRun = Inferred<typeof testInRunSchema>;

/**
 * What's written beside a test that makes it not for this run, in the words a reader finds there, as `store-setup` or `tries`; null where it's for this
 * run. Worked out from its project, its name and its tags, never from what its steps did. A package's config gives its own to the preset; one that
 * gives none has only tests that are for every run.
 */
export type NotForThisRun = (test: TestInRun) => Inferred<typeof shownWordsSchema> | null;

/**
 * How a test ended. `skipped-itself`: its mode is `run`, it ended skipped, and nothing it's under failed, up to its file. `skipped-by-tag`: Vitest skipped it by
 * `tag`, one of those the run was told to skip; with two such tags it's once, by the deliberate one.
 *
 * Not here, since each would be said of a test that it isn't so of (cl-vk7/997, cl-rp1/1051):
 *
 * - one tagged `not-built:`, which is slice-041's to judge;
 * - one under a hook that failed, which never came to be run: the run fails by the hook's own error;
 * - any that was skipped in a run that was stopped, as by `--bail`: it fails already;
 * - in a filtered run, any skipped by a tag: nothing tells it from one that the filter left out.
 */
export const endedSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("passed"), test: testInRunSchema }),
  z.strictObject({ is: z.literal("failed"), test: testInRunSchema }),
  z.strictObject({ is: z.literal("skipped-itself"), test: testInRunSchema }),
  z.strictObject({ is: z.literal("skipped-by-tag"), test: testInRunSchema, tag: testTagSchema }),
]);
export type Ended = Inferred<typeof endedSchema>;

/** How many tests there are for one thing that's written, a test once in each project. */
export const forWhatIsWrittenSchema = z.strictObject({
  written: shownWordsSchema,
  tests: counted("tests not done, for one thing written beside them", z.int().positive()),
});
export type ForWhatIsWritten = Inferred<typeof forWhatIsWrittenSchema>;

/**
 * - `refused`: a line each, and any fails the run, a filtered one too. `  <project>: <file> > <test>: ` and then, of one that skipped itself and was for this run, `it skipped
 *   itself, and nothing beside it says so`; of one that passed and wasn't for this run, `it passed, and what's beside it says that it isn't for this run: <written>`.
 * - `skipped`: the deliberate skips, by `blocked-by:…` and `test-phase:by-hand`.
 * - `notForThisRun`: what another run does, or another project of this one: by `NotForThisRun`, and by the tags for a daily or for stress.
 *
 * Both lists are in the order of `written`.
 */
export type SkipsJudged = (
  notFor: NotForThisRun,
  ended: readonly Ended[],
) => {
  readonly refused: readonly Inferred<typeof reportLineSchema>[];
  readonly skipped: readonly ForWhatIsWritten[];
  readonly notForThisRun: readonly ForWhatIsWritten[];
};

/**
 * What a run says at its end, nothing where both lists are empty:
 *
 *     skipped, as written beside them: 30 by blocked-by:slice-002e
 *     not for this run: 2310 by store-setup, 36 by tries
 */
export type SkipsSaid = (
  judged: Pick<ReturnType<SkipsJudged>, "skipped" | "notForThisRun">,
) => readonly Inferred<typeof shownWordsSchema>[];
