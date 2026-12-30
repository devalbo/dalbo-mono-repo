import { type ShownWords, shownWords } from "dalbo-brands";
import { type DocString, Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";

/** Part of what a command printed, held whole: `facts migrate` says a few lines for each thing it did, and the rest are another scenario's (slice-062h). */

/** `said` as it has to be printed, its lines whole and in a row; `…` is one character or more, as in `it prints:`. */
const together = (said: ShownWords): RegExp => {
  const itself = said.replaceAll(/[\\^$.*+?()[\]{}|/]/gu, String.raw`\$&`);
  return new RegExp(`^${itself.replaceAll("…", ".+")}$`, "mu");
};
Then("it prints these lines together:", (world: Scenario, said: DocString) => {
  const { stdout } = world.ran;
  expect(stdout).toMatch(together(shownWords(said.toString())));
});

Then(/^it says once "(?<said>.+)"$/u, (world: Scenario, said: ShownWords) => {
  const { stdout } = world.ran;
  expect(stdout.split(said), stdout).toHaveLength(2);
});
