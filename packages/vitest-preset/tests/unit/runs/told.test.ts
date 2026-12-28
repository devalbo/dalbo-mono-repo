import { freeTextSchema } from "dalbo-brands";
import { checkRunSchema, suiteStartingSchema } from "dalbo-shared-dalbo-folder";
import { describe, expect, it, vi } from "vitest";
import type { z } from "zod";
import { devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { handedIn } from "#src/runs/handed.ts";
import { resultsIn, type RunSeen } from "#src/runs/results.ts";
import { stageTeller, type Tells } from "#src/runs/told.ts";
import { waitedIn } from "#src/runs/waited.ts";

/** What a run of the checks tells of a stage, and what's known of its waits (slice-003a4, Designs 2 and 13). */

const COVERAGE = devCheckTypeSchema.parse("coverage");
const PROPERTY = devCheckTypeSchema.parse("property");
const NOT_WAITED: RunSeen = { stoppedAt: null, waited: () => null };
/** Two that failed by one check, in two packages, and one that's no check of the stage's. */
const RESULTS = resultsIn(
  fileTextSchema.parse(
    JSON.stringify({
      status: "completed",
      actions: [
        { label: "RunTask(brands:coverage)", status: "failed" },
        { label: "RunTask(facts:coverage)", status: "failed" },
        { label: "RunTask(brands:lint)", status: "failed" },
        { label: "RunTask(facts:property)", status: "passed" },
      ],
    }),
  ),
  NOT_WAITED,
);

describe("a stage, told", () => {
  it("is each of its own checks' results, then its end, a check that failed named once", () => {
    // Arrange
    const tells = vi.fn<Tells>();
    const teller = stageTeller(tells, "tests", [COVERAGE, PROPERTY]);

    // Act
    teller.began();
    teller.ended(false, RESULTS);

    // Assert
    const [inBrands, inFacts, , property] = RESULTS;
    expect(tells.mock.calls.flat()).toStrictEqual([
      { is: "stage-began", stage: "tests", runs: [COVERAGE, PROPERTY] },
      { is: "check-ended", result: inBrands },
      { is: "check-ended", result: inFacts },
      { is: "check-ended", result: property },
      { is: "stage-ended", stage: "tests", passed: false, failed: [COVERAGE] },
    ]);
  });
});

type Suite = Parameters<typeof waitedIn>[0][number];
type StartedAt = z.input<typeof checkRunSchema.shape.since> | null;
const suite = (
  tests: z.input<typeof suiteStartingSchema.shape.tests>,
  startedAt: StartedAt,
): Suite => ({
  package: suiteStartingSchema.shape.package.parse("brands"),
  tests: suiteStartingSchema.shape.tests.parse(tests),
  askedAt: checkRunSchema.shape.since.parse("2026-12-28T17:00:00.000Z"),
  startedAt: checkRunSchema.shape.since.nullable().parse(startedAt),
});

const BRANDS = freeTextSchema.parse("brands");
const FACTS = freeTextSchema.parse("facts");

describe("how long a check waited for its workers", () => {
  it.each([
    { check: "coverage", tests: "unit" },
    { check: "quick-unit", tests: "unit" },
    { check: "scenarios-whole", tests: "scenarios-whole" },
  ])("is its suite's wait: for $check, that of $tests", ({ check, tests }) => {
    // Act
    const waited = waitedIn([
      suite(tests, "2026-12-28T17:00:01.000Z"),
      suite(tests, "2026-12-28T17:00:09.500Z"),
      suite("stress", "2026-12-28T17:00:20.000Z"),
    ]);

    // Assert
    expect(waited(devCheckTypeSchema.parse(check), BRANDS)).toBe(9500);
  });

  it("isn't known of a check with no suite there, or whose suite never had its workers", () => {
    // Act
    const waited = waitedIn([suite("property", null)]);

    // Assert
    expect(waited(PROPERTY, BRANDS)).toBeNull();
    expect(waited(PROPERTY, FACTS)).toBeNull();
    expect(waited(COVERAGE, BRANDS)).toBeNull();
  });
});

describe("what's handed to a step's program", () => {
  it("is where to tell and what's under review, taken out of the rest", () => {
    // Act
    const handed = handedIn([
      "check",
      "--reviewing",
      "source-code",
      "--force",
      "--told-in",
      "/told",
      "--reviewing",
      "test-suite",
      "--summary",
      "none",
    ]);

    // Assert
    expect(handed).toStrictEqual({
      toldIn: "/told",
      reviewing: ["source-code", "test-suite"],
      rest: ["check", "--force", "--summary", "none"],
    });
    expect(handedIn(["check"])).toStrictEqual({ toldIn: null, reviewing: [], rest: ["check"] });
  });
});
