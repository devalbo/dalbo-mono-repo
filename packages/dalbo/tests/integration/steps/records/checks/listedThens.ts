import { Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { commandSchema } from "#tests/helpers/featureWords.ts";
import { manySchema, reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import { runBeforeLast } from "#tests/integration/steps/records/checks/made/checksKept.ts";
import { runIn } from "#tests/integration/steps/records/checks/made/checksRun.ts";
import { repoOf } from "#tests/integration/steps/records/checks/made/checksWorld.ts";

/** What `dalbo runs` lists (slice-003a4). */

/** `dalbo runs`' lines of runs: each has whoever ran it. */
const listed = (world: Scenario) =>
  world.ran.stdout.split("\n").filter((line) => / cl-[a-z]+\d /u.test(line));
Then(
  /^it lists (?<many>\d+) runs?$/u,
  reading(wordsOf([manySchema]), (world, many) => {
    expect(listed(world)).toHaveLength(many);
  }),
);
Then(
  /^run (?<at>\d+) of the list has "(?<words>.+)"$/u,
  reading(wordsOf([manySchema, saidSchema]), (world, at, words) => {
    expect(listed(world)[at - 1]).toContain(words);
  }),
);
Then(
  /^run (?<at>\d+) of the list doesn't have "(?<words>.+)"$/u,
  reading(wordsOf([manySchema, saidSchema]), (world, at, words) => {
    expect(listed(world)[at - 1]).not.toContain(words);
  }),
);
Then("they're listed newest first", (world: Scenario) => {
  const began = listed(world).map((line) => /\d\d-\d\d \d\d:\d\d/u.exec(line)?.[0]);
  expect(began).not.toContain(undefined);
  expect(began).toStrictEqual(
    began.toSorted((one, other) => String(other).localeCompare(String(one))),
  );
});

/** Of one run, shown whole: a check's own line names the run its result is from. */
Then(
  /^it says (?<check>\S+) is from the cache, run by the run before it$/u,
  reading(wordsOf([saidSchema]), (world, check) => {
    const lines = world.ran.stdout.split("\n").filter((line) => line.startsWith(`${check} `));
    expect(lines).toHaveLength(1);
    expect(lines[0]).toContain(`the cache, run by ${runBeforeLast(repoOf(world))}`);
  }),
);

/** A whole pass, as the list has it: `passed`, then how long it took, and nothing between. */
const WHOLE_PASS = / review .* passed, [\d<]/u;
const FOR_ITS_COMMIT = commandSchema.parse(
  "pnpm dalbo runs --commit {{the commit it began on}} --author cl-rp1",
);
Then("its commit has a pass of review", async (world: Scenario) => {
  await runIn(world, FOR_ITS_COMMIT, ".");
  expect(listed(world).filter((line) => WHOLE_PASS.test(line))).toHaveLength(1);
});
Then("the run is listed for its commit, and is no pass of review", async (world: Scenario) => {
  await runIn(world, FOR_ITS_COMMIT, ".");
  expect(listed(world)).toHaveLength(1);
  expect(listed(world).filter((line) => WHOLE_PASS.test(line))).toStrictEqual([]);
});
