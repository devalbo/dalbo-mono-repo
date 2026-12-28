import { counted, defaultBranded, type Inferred, nonEmptyFreeText } from "dalbo-brands";
import { z } from "zod";
import { testReportSchema } from "../reports.ts";

/**
 * slice-023i: how long each test goes with nothing told, and the list of those that go too long. By cl-albo1, 2026-12-28, the first
 * version. In `packages/vitest-preset/src/daily/`.
 */

/** Quiet this long, and it goes on the list. It comes off in the commit that changes the test, and never by a quick day. */
export const GOES_ON_MS = 30_000;
/** What the reporter keeps: shorter ones are only counted. */
export const KEPT_FROM_MS = 5000;

export const quietMsSchema = counted(
  "a stretch with nothing told, in ms",
  z.number().nonnegative(),
);
export const quietPackageSchema = defaultBranded(
  "QuietPackage",
  z.string().regex(/^packages\/[a-z][a-z0-9-]*$/u),
).schema();
/** How a test ended. Only one that passed says how quiet it is when it's well. */
export const quietEndedSchema = defaultBranded(
  "QuietEnded",
  z.enum(["passed", "failed", "skipped"]),
).schema();
/** A test by its project, its file and its full name, as Vitest gives them: a scenario runs once for each store. Two of one name are one, by the longer. */
const testSchema = z.strictObject({
  project: defaultBranded("QuietTestProject", z.string().min(1)).schema(),
  file: defaultBranded("QuietTestFile", z.string().min(1)).schema(),
  test: defaultBranded("QuietTestName", z.string().min(1)).schema(),
});

/** One run's, at `.check/numbers/<run>-quiet.json`. Written at its end alone, the last run's taken away as it starts, so one stopped has none. */
export const quietMeasuredSchema = z.strictObject({
  run: testReportSchema,
  /** Every test that was started, those too quick to keep among them. */
  tests: counted("tests measured", z.number().int().nonnegative()),
  /** The longest with no test running, as in a `beforeAll`: said, and on no row. */
  outsideTestsMs: quietMsSchema,
  /** Each at `KEPT_FROM_MS` or more, and each that's on the list however quick, so a row whose test isn't here has no test. */
  kept: z.array(
    z.strictObject({ ...testSchema.shape, quietMs: quietMsSchema, ended: quietEndedSchema }),
  ),
});
export type QuietMeasured = Inferred<typeof quietMeasuredSchema>;

/** `quiet-tests.approved.json`, in slice-047d's form. */
export const quietRowSchema = z.strictObject({
  package: quietPackageSchema,
  run: testReportSchema,
  ...testSchema.shape,
  approvedBy: nonEmptyFreeText("who approved it, when, in their words").optional(),
});
export type QuietRow = Inferred<typeof quietRowSchema>;
export const quietListSchema = z.strictObject({
  approvedBy: nonEmptyFreeText("devalbo's words for the list, and the daily it was made from"),
  rows: z.array(quietRowSchema),
});
export type QuietList = Inferred<typeof quietListSchema>;

/** A run the daily has, and what it measured; null where it left no file. */
export interface RunMeasured {
  readonly package: Inferred<typeof quietPackageSchema>;
  readonly run: Inferred<typeof testReportSchema>;
  readonly measured: QuietMeasured | null;
}

type Quiet = QuietRow & {
  readonly quietMs: Inferred<typeof quietMsSchema>;
  readonly ended: Inferred<typeof quietEndedSchema>;
};
/** What the daily finds. The longest first in each. */
export interface QuietFound {
  /** At `GOES_ON_MS` or more, and on no row. */
  readonly newlyQuiet: readonly Quiet[];
  /** On a row, and at `GOES_ON_MS` or more. */
  readonly stillQuiet: readonly Quiet[];
  /** On a row, and under that this time, however it ended: said, and the row stays. */
  readonly quickToday: readonly Quiet[];
  /** On a row, its run measured, and no such test: renamed, or gone. */
  readonly notThere: readonly QuietRow[];
  /** Each run with no file. Any at all, and the answer is `not known`: none of its rows is said to be anything. */
  readonly notMeasured: readonly Pick<RunMeasured, "package" | "run">[];
}
export type QuietFoundOf = (runs: readonly RunMeasured[], list: QuietList) => QuietFound;
