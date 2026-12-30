import { type ShownWords, shownWords } from "dalbo-brands";
import { Then } from "quickpickle";
import { expect } from "vitest";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import { linesStarting } from "./linesStarting.ts";

/** What a command says of a write that was stopped (slice-062g, Designs 8 and 9). */

Then("it says nothing on stderr", (world: Scenario) => {
  expect(world.ran.stderr).toBe("");
});

Then(/^it says once on stderr "(?<words>.+)"$/u, (world: Scenario, words: ShownWords) => {
  const { stderr } = world.ran;
  expect(linesStarting(shownWords(stderr), words), stderr).toHaveLength(1);
});

// A refusal, on stdout as every other: what was finished, and that this command wrote nothing.
Then(/^it says WRITE_FINISHED, naming "(?<words>.+)"$/u, (world: Scenario, words: ShownWords) => {
  const { stdout, stderr } = world.ran;
  const [first = "", second = ""] = stdout.split("\n");
  expect(first, `${stdout}${stderr}`).toMatch(
    /^dalbo: WRITE_FINISHED: your .+ is in every store: /u,
  );
  expect(first).toContain(words);
  expect(second).toContain("nothing more was written: run it again if you want another");
});

Then(/^it doesn't say "(?<words>.+)" on stderr$/u, (world: Scenario, words: ShownWords) => {
  expect(world.ran.stderr).not.toContain(words);
});
