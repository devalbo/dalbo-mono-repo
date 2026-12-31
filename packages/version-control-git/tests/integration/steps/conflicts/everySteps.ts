import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { cameOf } from "#tests/helpers/real/asked/attempts.ts";
import { answered, asksAll, came, was } from "#tests/helpers/real/asked/keeps.ts";
import { NOT_LINES, ofConflicts } from "#tests/helpers/real/asked/questions.ts";
import { BOTH, mergeStopped } from "#tests/helpers/real/made/stopped.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { spoilsList } from "#tests/helpers/real/made/wrong.ts";
import { asksOf, begins, repoCalled, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Every question of what's in conflict, asked while the repo is held, of one that's to be left as it was, and of one that can't answer (slice-066). */

Given(
  /^a (?<system>\w+) repo with a merge stopped, and "both\.txt" in conflict$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    await mergeStopped(repo);
  },
);
Given(
  /^I've asked it what's in conflict, and merged the three texts of "both\.txt" by line$/u,
  async (told: Told) => {
    asksAll.set(told, ofConflicts(asksOf(told), repoOf(told)));
    await answered.from(told, asksAll.get(told)());
  },
);
When(
  /^I ask it what's in conflict, and merge the three texts of "both\.txt" by line$/u,
  async (told: Told) => {
    await was.from(told, asItIs(repoOf(told)));
    await answered.from(told, ofConflicts(asksOf(told), repoOf(told))());
  },
);
Then(/^"both\.txt" is in conflict still$/u, async (told: Told) => {
  const found = await valueOf(asksOf(told).conflicts.inConflict(repoOf(told).folder));
  expect(found?.map(({ file }) => file)).toStrictEqual([BOTH]);
  await expect(repoOf(told).git("diff", "--name-only", "--diff-filter=U")).resolves.toBe(BOTH);
});

Given(
  /^a (?<system>\w+) repo with a merge stopped, whose own list of what it keeps has been overwritten with "(?<text>[^"]+)"$/u,
  async (told: Told, system: StepWord, text: StepWord) => {
    const repo = await begins(told, system);
    await mergeStopped(repo);
    await spoilsList(repo, text);
  },
);
When("I ask each of the two what's in conflict", async (told: Told) => {
  const { conflicts } = asksOf(told);
  const folders = ["repo", "plain"].map((name) => repoCalled(told, name).folder);
  await came.from(told, Promise.all(folders.map((folder) => cameOf(conflicts.inConflict(folder)))));
});
When(
  "I ask the first to merge by line a text that has a zero byte in it, which no system takes for lines",
  async (told: Told) => {
    const { conflicts } = asksOf(told);
    const one = await cameOf(conflicts.mergedByLine(repoOf(told).folder, NOT_LINES));
    came.set(told, [...came.get(told), one]);
  },
);
Then(/^"plain" isn't said to have no merge stopped$/u, (told: Told) => {
  expect(came.get(told)[1]?.is).toBe("failed");
});
