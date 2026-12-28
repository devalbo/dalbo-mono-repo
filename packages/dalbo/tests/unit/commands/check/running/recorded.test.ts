import { timestampSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import type { CheckLogs } from "#src/commands/check/checkLogs.ts";
import { checkNamedSchema, exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";
import type { ToldRead } from "#src/commands/check/followed.ts";
import { recorderOf, type RunEnd } from "#src/commands/check/running/recorded.ts";
import {
  begins,
  checkEnded,
  ended,
  runBegan,
  runStart,
  stageBegan,
  stageEnded,
} from "#tests/helpers/across/checks/checksTold.ts";
import {
  logsInMemory,
  RESULTS_LOG,
  RUNS_LOG,
  TAKES_ALL,
} from "#tests/helpers/across/checks/logsInMemory.ts";

/** A run of checks put in the two logs as it goes (slice-003a4, Designs 3, 4 and 13). */

const NOW = timestampSchema.parse("2026-12-28T02:20:00.000Z");
const WELL: RunEnd = { exited: exitedSchema.parse(0), treeMoved: false };
const BADLY: RunEnd = { exited: exitedSchema.parse(1), treeMoved: false };
const WHOLE = [begins({}), stageBegan({}), checkEnded({}), stageEnded({}), ended(true)];

/** Each line told in turn, and then its end. */
const recorded = async (logs: CheckLogs, told: readonly ToldRead[], end: RunEnd) => {
  const recorder = recorderOf(logs, runStart(), () => NOW);
  for (const line of told) await recorder.told(line);
  return recorder.ended(end);
};
const keptIn = async (logs: CheckLogs) => {
  const { lines: runs } = await logs.runs();
  const { lines: checks } = await logs.checks();
  return { runs, checks };
};

describe("a run that's recorded", () => {
  it("has its start, each stage, each check's result and its end, in order", async () => {
    // Arrange
    const logs = logsInMemory(TAKES_ALL);

    // Act
    const came = await recorded(logs, WHOLE, WELL);

    // Assert
    const { runs, checks } = await keptIn(logs);
    expect(came).toStrictEqual({
      how: { is: "passed", partial: false },
      leftOut: [],
      stoodOn: null,
      not: [],
    });
    expect(runs).toMatchObject([
      { is: "began", leftOut: [], cache: "none" },
      { is: "stage", stage: "static", how: "began", at: NOW },
      { is: "stage", stage: "static", how: "passed" },
      { is: "ended", how: { is: "passed" }, exited: 0, treeMoved: false },
    ]);
    expect(checks).toMatchObject([{ stage: "static", at: NOW, result: { check: "lint" } }]);
  });

  it("says what it leaves out, and a stage that failed", async () => {
    // Arrange
    const logs = logsInMemory(TAKES_ALL);
    const leavesOut = [checkNamedSchema.parse("unit")];
    const failed = [checkNamedSchema.parse("lint")];

    // Act
    await recorded(
      logs,
      [begins({ leavesOut }), stageBegan({}), stageEnded({ passed: false, failed })],
      BADLY,
    );

    // Assert
    const { runs } = await keptIn(logs);
    expect(runs).toMatchObject([
      { is: "began", leftOut: ["unit"] },
      { is: "stage", how: "began" },
      { is: "stage", how: "failed" },
      { is: "ended", how: { is: "failed", stage: "static", failed: ["lint"] }, exited: 1 },
    ]);
  });
});

describe("a run that has only begun", () => {
  it("is there from the program's first line, before anything else is told", async () => {
    // Arrange
    const logs = logsInMemory(TAKES_ALL);
    const recorder = recorderOf(logs, runStart(), () => NOW);

    // Act
    await recorder.told(begins({}));

    // Assert
    const { runs } = await keptIn(logs);
    expect(runs).toStrictEqual([runBegan({})]);
  });
});

describe("a program that says less than it should", () => {
  it("has its start put there as it ends, where it said nothing", async () => {
    // Arrange
    const logs = logsInMemory(TAKES_ALL);

    // Act
    const { how } = await recorded(logs, [], WELL);

    // Assert
    const { runs } = await keptIn(logs);
    expect(how).toMatchObject({ is: "disagrees" });
    expect(runs).toMatchObject([{ is: "began", leftOut: null, cache: null }, { is: "ended" }]);
  });

  it("is no pass with lines that can't be read, and begins once", async () => {
    // Arrange
    const logs = logsInMemory(TAKES_ALL);

    // Act
    const { how } = await recorded(logs, [null, null, ...WHOLE], WELL);

    // Assert
    const { runs } = await keptIn(logs);
    expect(how).toMatchObject({ is: "disagrees", why: "it told a line that dalbo can't read" });
    expect(runs.filter(({ is }) => is === "began")).toMatchObject([{ leftOut: null }]);
  });

  it("has no result kept that was told in no stage", async () => {
    // Arrange
    const logs = logsInMemory(TAKES_ALL);

    // Act
    const { not } = await recorded(logs, [checkEnded({})], BADLY);

    // Assert
    const { runs, checks } = await keptIn(logs);
    expect(not).toStrictEqual([]);
    expect(runs).toMatchObject([{ is: "began", leftOut: null }, { is: "ended" }]);
    expect(checks).toStrictEqual([]);
  });
});

const WHY = "ENOSPC: no space left";
describe("a log that can't be written", () => {
  it.each([
    { part: "start", log: RUNS_LOG, from: 0, runs: 0, checks: 0 },
    { part: "stages", log: RUNS_LOG, from: 1, runs: 1, checks: 1 },
    { part: "end", log: RUNS_LOG, from: 3, runs: 3, checks: 1 },
    { part: "checks", log: RESULTS_LOG, from: 0, runs: 4, checks: 0 },
  ])("costs what it was to keep, said, and not how the run came out: $part", async (row) => {
    // Arrange
    const logs = logsInMemory({ full: row });

    // Act
    const { how, not } = await recorded(logs, WHOLE, WELL);

    // Assert
    const kept = await keptIn(logs);
    expect(how).toStrictEqual({ is: "passed", partial: false });
    expect(not[0]).toStrictEqual({ part: row.part, why: WHY });
    expect(kept.runs).toHaveLength(row.runs);
    expect(kept.checks).toHaveLength(row.checks);
  });
});
