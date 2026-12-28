import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type DataTable, Then } from "quickpickle";
import { expect } from "vitest";
import {
  checkNamedSchema,
  reportStartSchema,
  stageNamedSchema,
  typedInFolderSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import {
  begunIn,
  endOf,
  lastIn,
  logAt,
  LOGS,
  reportsOf,
  resultLines,
  runLines,
} from "#tests/integration/steps/records/checks/made/checksKept.ts";
import { CHECKS_BY, repoOf } from "#tests/integration/steps/records/checks/made/checksWorld.ts";
import { resultRowsSchema } from "#tests/integration/steps/records/checks/made/resultRows.ts";

/** How dalbo kept a run of a scenario's checks (slice-003a4). */

const lastEnd = (world: Scenario) => {
  const repo = repoOf(world);
  const { run } = lastIn(repo);
  const end = endOf(repo, run);
  return end?.how ?? null;
};
Then("no run is kept", (world: Scenario) => {
  expect(runLines(repoOf(world))).toStrictEqual([]);
});
Then("the run is kept as passed", (world: Scenario) => {
  expect(lastEnd(world)).toStrictEqual({ is: "passed", partial: false });
});
Then("the run is kept as passed in part", (world: Scenario) => {
  expect(lastEnd(world)).toStrictEqual({ is: "passed", partial: true });
});
Then("the run is kept as disagrees", (world: Scenario) => {
  expect(lastEnd(world)?.is).toBe("disagrees");
});
Then(
  /^the run is kept as failed in (?<stage>\S+), by (?<check>\S+)$/u,
  reading(wordsOf([stageNamedSchema, checkNamedSchema]), (world, stage, check) => {
    expect(lastEnd(world)).toStrictEqual({ is: "failed", stage, failed: [check] });
  }),
);
Then("the run is kept as failed, in no stage", (world: Scenario) => {
  expect(lastEnd(world)).toStrictEqual({ is: "failed", stage: null, failed: [] });
});
Then("the run is kept, with no end", (world: Scenario) => {
  expect(begunIn(repoOf(world))).toHaveLength(1);
  expect(lastEnd(world)).toBeNull();
});

Then("each of its checks is kept:", (world: Scenario, table: DataTable) => {
  const repo = repoOf(world);
  const { run } = lastIn(repo);
  const kept = resultLines(repo).filter((line) => line.run === run);
  const shown = kept.map(({ stage, result: { check, place, how, tookMs, waitedMs } }) => ({
    stage,
    check,
    place,
    how,
    tookMs,
    waitedMs,
  }));
  expect(shown).toStrictEqual(resultRowsSchema.parse(table.hashes()));
});

Then(
  /^the run is kept as typed in (?<folder>\S+)$/u,
  reading(wordsOf([typedInFolderSchema]), (world, folder) => {
    expect(lastIn(repoOf(world)).typedInFolder).toBe(folder);
  }),
);
Then(
  /^the run's command is kept as "(?<words>.+)"$/u,
  reading(wordsOf([saidSchema]), (world, words) => {
    expect(lastIn(repoOf(world)).startedCommand.join(" ")).toBe([...CHECKS_BY, words].join(" "));
  }),
);
Then("the worktree's own folder is in its report, and in neither log", async (world: Scenario) => {
  const repo = repoOf(world);
  for (const log of LOGS) expect(readFileSync(logAt(repo, log), "utf8")).not.toContain(repo.main);
  const reports = await reportsOf(repo);
  expect(reports).toHaveLength(1);
  const start = readFileSync(join(reports.join(""), "start.json"), "utf8");
  const { worktreeAt } = reportStartSchema
    .pick({ worktreeAt: true })
    .loose()
    .parse(JSON.parse(start));
  expect(worktreeAt).toBe(repo.main);
});

const WHOLE = ["began", "static began", "static passed", "tests began", "tests passed", "ended"];
Then("two runs are kept, each with its own two stages and its own end", (world: Scenario) => {
  const repo = repoOf(world);
  const runs = begunIn(repo).map((line) => line.run);
  expect(new Set(runs).size).toBe(2);
  for (const run of runs) {
    const own = runLines(repo).filter((line) => line.run === run);
    const steps = own.map((line) => (line.is === "stage" ? `${line.stage} ${line.how}` : line.is));
    expect(steps).toStrictEqual(WHOLE);
    expect(resultLines(repo).filter((line) => line.run === run)).toHaveLength(3);
  }
});
