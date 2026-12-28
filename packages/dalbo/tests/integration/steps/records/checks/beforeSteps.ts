import { appendFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { type DataTable, Given } from "quickpickle";
import { expect } from "vitest";
import type { RunLogged } from "#src/commands/check/dalboCheck.contract.ts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { manySchema, reading, wordsOf } from "#tests/integration/steps/reading.ts";
import {
  CUT_SHORT,
  logAt,
  reportsOf,
} from "#tests/integration/steps/records/checks/made/checksKept.ts";
import { repoOf } from "#tests/integration/steps/records/checks/made/checksWorld.ts";
import {
  beforeRowsSchema,
  endAlone,
  linesBefore,
  manyRows,
} from "#tests/integration/steps/records/checks/made/runsBefore.ts";

/** What `dalbo runs` has to read (slice-003a4). */

const kept = (world: Scenario, lines: readonly RunLogged[]): void => {
  const whole = lines.map((line) => `${JSON.stringify(line)}\n`);
  appendFileSync(logAt(repoOf(world), "check-runs"), whole.join(""));
};
Given("the log of runs has, from before:", (world: Scenario, table: DataTable) => {
  const rows = beforeRowsSchema.parse(table.hashes());
  kept(world, linesBefore(repoOf(world), rows));
});
Given(
  /^the log of runs has (?<many>\d+) runs, a minute apart$/u,
  reading(wordsOf([manySchema]), (world, many) => {
    kept(world, linesBefore(repoOf(world), manyRows(many)));
  }),
);
Given("the log of runs has a line cut short", (world: Scenario) => {
  appendFileSync(logAt(repoOf(world), "check-runs"), CUT_SHORT);
});
Given("the log of results has a line cut short", (world: Scenario) => {
  appendFileSync(logAt(repoOf(world), "check-results"), CUT_SHORT);
});
Given("the log of runs has the end of a run that never began", (world: Scenario) => {
  kept(world, [endAlone()]);
});
Given("the run's report has been taken away", async (world: Scenario) => {
  const reports = await reportsOf(repoOf(world));
  expect(reports).toHaveLength(1);
  await rm(reports.join(""), { recursive: true });
});
