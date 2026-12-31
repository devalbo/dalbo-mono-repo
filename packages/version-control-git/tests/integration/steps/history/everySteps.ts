import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { answered, asksAll, was } from "#tests/helpers/real/asked/keeps.ts";
import { NEVER_HAD, ofHistory } from "#tests/helpers/real/asked/questions.ts";
import { makesAll, type Planned } from "#tests/helpers/real/made/graph.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { cloneOf, writes } from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  commitOf,
  remembers,
  repoOf,
  THE_REPO,
  type Told,
} from "#tests/helpers/real/scene.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Every question of what's committed, asked while the repo is held, of one that's to be left as it was, and of one that can't answer (slice-066). */

const planned = (name: StepWord, on: StepWord, from: StepWord | null): Planned => ({
  name,
  on,
  from,
  merged: null,
  says: `the commit ${name}`,
  file: `docs/${name}.txt`,
});
/** "side" merged into "main", which has gone on since. */
const TWO_BRANCHES = [
  planned("A", "main", null),
  planned("S", "side", "A"),
  planned("B", "main", "A"),
  { ...planned("M", "main", "B"), merged: "S" },
  planned("C", "main", "M"),
];
const hasTwoBranches = async (told: Told, system: StepWord): Promise<void> => {
  const repo = await begins(told, system);
  await makesAll(repo, TWO_BRANCHES, told.scene.commits);
};
const asksHistory = (told: Told): void => {
  const [first, last] = [commitOf(told, "A"), commitOf(told, "C")];
  asksAll.set(told, ofHistory(asksOf(told), repoOf(told), first, last));
};

Given(
  /^a (?<system>\w+) repo with two branches, one of them merged into the other, and a clone's word of where it's shared$/u,
  async (told: Told, system: StepWord) => {
    await hasTwoBranches(told, system);
    const clone = await cloneOf(repoOf(told), "clone", "all");
    await clone.git("branch", "--quiet", "side", "origin/side");
    remembers(told, THE_REPO, clone);
  },
);
Given(
  /^a (?<system>\w+) repo with two branches, one of them merged into the other, a changed file, and one put forward to be committed$/u,
  async (told: Told, system: StepWord) => {
    await hasTwoBranches(told, system);
    const repo = repoOf(told);
    writes(repo, "docs/B.txt", "put forward\n");
    await repo.git("add", "docs/B.txt");
    writes(repo, "docs/A.txt", "changed\n");
  },
);
Given(/^I've asked it each question there is about what's committed: .+$/u, async (told: Told) => {
  asksHistory(told);
  await answered.from(told, asksAll.get(told)());
});
When(/^I ask it each question there is about what's committed: .+$/u, async (told: Told) => {
  asksHistory(told);
  await was.from(told, asItIs(repoOf(told)));
  await answered.from(told, asksAll.get(told)());
});
Then("the text whose hash I asked for isn't kept", async (told: Told) => {
  const [{ depths }, repo] = [asksOf(told), repoOf(told)];
  const hash = await valueOf(depths.hashOf(repo.folder, NEVER_HAD));
  const { code } = await repo.tries(["cat-file", "-e", hash]);
  expect(code).not.toBe(0);
});
