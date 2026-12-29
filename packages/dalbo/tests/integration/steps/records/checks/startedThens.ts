import { Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { reading, saidSchema, wordsOf } from "#tests/integration/steps/reading.ts";
import {
  checksOf,
  heardIn,
  type Worktree,
} from "#tests/integration/steps/records/checks/made/checksWorld.ts";
import { wordHeard, type WordsHeard } from "#tests/integration/steps/records/checks/made/story.ts";

/** What a scenario's checks program was started with, and what dalbo said (slice-003a4). */

const [OFFERS, TOLD_IN] = [wordHeard("--offers"), wordHeard("--told-in")];
/** Each start's words but dalbo's own, which are where the program is to write; a question of what it offers is no start. */
const startsIn = (world: Scenario, by: Worktree["by"]): readonly WordsHeard[] =>
  heardIn(checksOf(world), by)
    .filter((words) => !words.includes(OFFERS))
    .map((words) => {
      const at = words.indexOf(TOLD_IN);
      return at === -1 ? words : words.toSpliced(at, 2);
    });
Then(
  /^the checks program was started once, with "(?<words>.*)"$/u,
  reading(wordsOf([saidSchema]), (world, words) => {
    const starts = startsIn(world, "heard");
    expect(starts.map((each) => each.join(" "))).toStrictEqual([words]);
  }),
);
Then("the checks program was never started", (world: Scenario) => {
  expect(startsIn(world, "heard")).toStrictEqual([]);
});
Then("each worktree's program was started once", (world: Scenario) => {
  expect(startsIn(world, "heard")).toHaveLength(1);
  expect(startsIn(world, "heard-in-other")).toHaveLength(1);
});

/** On either: dalbo's words are beside the checks' own output, which goes on as it is. */
Then(
  /^dalbo says "(?<words>.+)"$/u,
  reading(wordsOf([saidSchema]), (world, words) => {
    expect(`${world.ran.stdout}\n${world.ran.stderr}`).toContain(words);
  }),
);
Then(
  /^dalbo doesn't say "(?<words>.+)"$/u,
  reading(wordsOf([saidSchema]), (world, words) => {
    expect(`${world.ran.stdout}\n${world.ran.stderr}`).not.toContain(words);
  }),
);
Then("it doesn't exit 0", (world: Scenario) => {
  expect(world.ran.code).not.toBe(0);
});
