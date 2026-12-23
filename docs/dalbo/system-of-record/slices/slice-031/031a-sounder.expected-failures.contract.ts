import { defaultBranded, type Inferred, nonEmptyFreeText, sentence } from "dalbo-brands";
import { z } from "zod";

/**
 * slice-031a's contract as code, for `packages/vitest-preset/src/expectedFailures.contract.ts`: a test expected to fail
 * says why, and passes only for that. What each does, and the cases, are in the slice's contract.
 */

/** The one file, at the repo's root, beside `coverage-exclusions.approved.json`. */
export const EXPECTED_FAILURES_FILE = "expected-failures.json";

export const failureKeySchema = defaultBranded(
  "FailureKey",
  z.string().regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u, "a key is lowercase words, hyphens between"),
).schema();
export type FailureKey = Inferred<typeof failureKeySchema>;

export const expectedFailureSchema = z.strictObject({
  key: failureKeySchema,
  words: nonEmptyFreeText("what its error says, found in it whole").refine(
    (words) => words.length >= 8,
    { error: "words long enough to be this failure's alone: 8 characters at least" },
  ),
  endedBy: nonEmptyFreeText("the backlog item or slice that ends it"),
  why: nonEmptyFreeText("why it's left failing"),
});
export type ExpectedFailure = Inferred<typeof expectedFailureSchema>;
export const expectedFailuresSchema = z.strictObject({
  failures: z
    .array(expectedFailureSchema)
    .refine((all) => new Set(all.map(({ key }) => key)).size === all.length, {
      error: "a key is there once",
    }),
});

/** How a scenario and a unit test name theirs. */
export const FAILS_WITH = {
  tag: sentence("@fails-with:{key}", { key: failureKeySchema }),
  name: sentence("{test…} (fails with {key})", {
    test: nonEmptyFreeText("the test's name"),
    key: failureKeySchema,
  }),
} as const;

export const testNameSchema = defaultBranded("TestName", z.string().min(1)).schema();
export type TestName = Inferred<typeof testNameSchema>;
export const scenarioTagSchema = defaultBranded("ScenarioTag", z.string().min(1)).schema();
export type ScenarioTag = Inferred<typeof scenarioTagSchema>;
/** What was wrong, in one error's words: a step's own text, the command and what it printed left out, but for the stderr of a wrong exit. */
export const errorWordsSchema = defaultBranded("ErrorWords", z.string()).schema();
export type ErrorWords = Inferred<typeof errorWordsSchema>;
/** A feature's or a test file's text. */
export const testTextSchema = defaultBranded("TestText", z.string()).schema();
export type TestText = Inferred<typeof testTextSchema>;

/** Pure: every key given, in order, so two are seen as two. One that isn't a key is thrown, by its brand. */
export type KeysInName = (name: TestName) => readonly FailureKey[];
export type KeysInTags = (tags: readonly ScenarioTag[]) => readonly FailureKey[];

/** A test expected to fail, once it has: its keys, as its name or tags give them, and its errors' words. */
export interface FailedAsExpected {
  readonly keys: readonly FailureKey[];
  readonly errors: readonly ErrorWords[];
}

/** Why it doesn't pass; null, it does. */
export const failureRefusalSchema = z.enum([
  "no key",
  "more than one key",
  "a key not in the file",
  "another failure",
]);
export type FailureRefusal = Inferred<typeof failureRefusalSchema>;

/** Pure: the run's setup file gives it each expected failure after its test, and fails the file for any refused. */
export type JudgedFailure = (
  failed: FailedAsExpected,
  known: readonly ExpectedFailure[],
) => FailureRefusal | null;

/** Pure: the keys no feature and no test names. A check of its own, since one test file can't see the others. */
export type UnusedKeys = (
  texts: readonly TestText[],
  known: readonly ExpectedFailure[],
) => readonly FailureKey[];
