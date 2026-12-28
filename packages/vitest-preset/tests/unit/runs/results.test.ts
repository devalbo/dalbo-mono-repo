import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { fileTextSchema } from "#src/quick/quick.contract.ts";
import { resultsIn, type RunSeen } from "#src/runs/results.ts";

/** Each check's result, by moon's own report (slice-003a4, Design 13), each action as moon 2.6.10 writes it. */

const MARK = "06d61f39fa7008278d60c7b4f96fd439fdcd45236cd316cde8395053b6671d4f";
const HASHED = { status: "passed", meta: { type: "hash-generation", hash: MARK } };
const EXITED = { status: "failed", meta: { type: "task-execution", exitCode: 1 } };
/** One whose program was ended by the stop, with no exit of its own. */
const KILLED = { status: "failed", meta: { type: "task-execution" } };
const COVERAGE = {
  label: "RunTask(brands:coverage)",
  status: "passed",
  duration: { secs: 2, nanos: 295_622_125 },
  finishedAt: "2026-12-28T17:32:42.530943",
  operations: [HASHED],
};
const FAILED = { ...COVERAGE, status: "failed", operations: [HASHED, EXITED, KILLED].slice(0, 2) };
const PASSED = {
  check: "coverage",
  place: "brands",
  how: "passed",
  fromCache: false,
  tookMs: 2296,
  waitedMs: 9000,
  filesRead: MARK,
};
const SEEN: RunSeen = { stoppedAt: null, waited: () => 9000 };
/** Told to stop a second after the check ended, and a second before. */
const STOPPED_AFTER = { ...SEEN, stoppedAt: Date.parse("2026-12-28T17:32:43.530Z") };
const STOPPED_BEFORE = { ...SEEN, stoppedAt: Date.parse("2026-12-28T17:32:41.530Z") };
type Ended = "completed" | "terminated";
const reportOf = (status: Ended, ...actions: readonly Partial<typeof FAILED>[]) =>
  fileTextSchema.parse(JSON.stringify({ status, actions }));

describe("a check's result", () => {
  it("is how it ended, how long it took and waited, and the mark of what it reads", () => {
    // Act
    const results = resultsIn(reportOf("completed", COVERAGE), SEEN);

    // Assert
    expect(results).toStrictEqual([PASSED]);
  });

  it.each(["cached", "cached-from-remote"])(
    "is from the cache where moon says %s, with no wait",
    (status) => {
      // Act
      const results = resultsIn(reportOf("completed", { ...COVERAGE, status }), SEEN);

      // Assert
      expect(results).toStrictEqual([{ ...PASSED, fromCache: true, waitedMs: null }]);
    },
  );

  it("has no time and no mark where moon gives none", () => {
    // Act
    const { label, status } = COVERAGE;
    const results = resultsIn(reportOf("completed", { label, status }), SEEN);

    // Assert
    expect(results).toStrictEqual([{ ...PASSED, tookMs: 0, filesRead: null }]);
  });
});

interface NoPass {
  readonly what: ReturnType<typeof shownWords>;
  readonly action: Partial<typeof FAILED>;
  readonly status: Ended;
  readonly seen: RunSeen;
  readonly how: "failed" | "not-known";
}
const NO_PASSES: readonly (readonly [NoPass])[] = [
  [
    {
      what: shownWords("failed"),
      action: FAILED,
      status: "completed",
      seen: SEEN,
      how: "failed",
    },
  ],
  [
    {
      what: shownWords("failed by itself before the run was stopped"),
      action: FAILED,
      status: "terminated",
      seen: STOPPED_AFTER,
      how: "failed",
    },
  ],
  [
    {
      what: shownWords("ended once the run was told to stop"),
      action: FAILED,
      status: "terminated",
      seen: STOPPED_BEFORE,
      how: "not-known",
    },
  ],
  [
    {
      what: shownWords("had no exit of its own in a run that was stopped"),
      action: { ...FAILED, operations: [HASHED, KILLED] },
      status: "terminated",
      seen: STOPPED_AFTER,
      how: "not-known",
    },
  ],
  [
    {
      what: shownWords("has no end in a run that was stopped"),
      action: { label: FAILED.label, status: "failed" },
      status: "terminated",
      seen: STOPPED_AFTER,
      how: "not-known",
    },
  ],
  [
    {
      what: shownWords("was going in a moon somebody else stopped"),
      action: FAILED,
      status: "terminated",
      seen: SEEN,
      how: "not-known",
    },
  ],
];

describe("a check that didn't pass", () => {
  it.each(NO_PASSES)("%o", ({ action, status, seen, how }) => {
    // Act
    const results = resultsIn(reportOf(status, action), seen);

    // Assert
    expect(results.map((result) => result.how)).toStrictEqual([how]);
  });
});

describe("what's no check's result", () => {
  it("is left out: moon's own steps, a task that's no check, and one never run", () => {
    // Arrange
    const report = reportOf(
      "completed",
      { label: "SyncWorkspace", status: "passed" },
      { label: "RunTask(brands:contract)", status: "passed" },
      { label: "RunTask(brands:lint)", status: "skipped" },
      COVERAGE,
    );

    // Act
    const results = resultsIn(report, SEEN);

    // Assert
    expect(results).toStrictEqual([PASSED]);
  });

  it.each([null, fileTextSchema.parse("{"), fileTextSchema.parse("{}")])(
    "is anything in a report that can't be read, as %s",
    (report) => {
      // Act, Assert
      expect(resultsIn(report, SEEN)).toStrictEqual([]);
    },
  );
});
