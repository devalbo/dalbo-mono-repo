import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import {
  mergeStopped,
  pickStopped,
  revertStopped,
  settles,
} from "#tests/helpers/real/made/stopped.ts";
import { commits, newRepo, type Repo, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, isOf, kept, remembers, type Told } from "#tests/helpers/real/scene.ts";
import { cellOf, meant, quoted, type StepWord, type Table } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Whether something has stopped in a folder, and isn't settled yet (slice-066). */

const atRest = async (repo: Repo): Promise<void> => {
  writes(repo, "both.txt", "was\n");
  await commits(repo, "the beginning");
  writes(repo, "both.txt", "changed\n");
};
const DOING: ReadonlyMap<StepWord, typeof atRest> = new Map([
  [`nothing, with a change to "both.txt" not committed`, atRest],
  ["another branch was being merged", mergeStopped],
  ["one commit of another branch was being put on it", pickStopped],
  ["an earlier commit was being taken back", revertStopped],
]);
Given(
  /^these (?<system>\w+) repos, the last three each stopped by a conflict in "both\.txt":$/u,
  async (told: Told, system: StepWord, table: Table) => {
    isOf(told, system);
    for (const row of table.hashes()) {
      const name = cellOf(row, "repo");
      const repo = await newRepo(told.scene.place, name);
      remembers(told, name, repo);
      await meant(DOING, cellOf(row, "what was being done there"))(repo);
    }
  },
);
/** The names of those that aren't settled. */
const unsettledOf = async (told: Told): Promise<readonly StepWord[]> => {
  const repos = told.scene.repos.all();
  const are = await Promise.all(
    repos.map(([, { folder }]) => valueOf(asksOf(told).folder.unsettled(folder))),
  );
  return repos.map(([name]) => name).filter((_name, at) => are[at] === true);
};
const unsettled = kept<readonly (readonly StepWord[])[]>("which aren't settled");
When(
  "I ask of each whether something isn't settled, then settle and commit the last three, and ask again",
  async (told: Told) => {
    const once = await unsettledOf(told);
    for (const [, repo] of told.scene.repos.all().slice(1)) await settles(repo);
    const twice = await unsettledOf(told);
    unsettled.set(told, [once, twice]);
  },
);
Then(
  /^the first time (?<names>.+) aren't settled, and "at-rest" is$/u,
  (told: Told, names: StepWord) => {
    expect(unsettled.get(told)[0]).toStrictEqual(quoted(names));
    expect(told.scene.repos.all().map(([name]) => name)).toStrictEqual([
      "at-rest",
      ...quoted(names),
    ]);
  },
);
Then("the second time all four are settled", (told: Told) => {
  expect(unsettled.get(told)[1]).toStrictEqual([]);
});
