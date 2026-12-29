import { commitSchema } from "dalbo-facts";
import { checkpointPathSchema } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { cameOf } from "#tests/helpers/real/asked/attempts.ts";
import { came } from "#tests/helpers/real/asked/keeps.ts";
import { commits, headOf, plainFolder } from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  remembers,
  repoCalled,
  repoOf,
  type Told,
} from "#tests/helpers/real/scene.ts";
import { branchOf, type StepWord } from "#tests/helpers/real/words.ts";

/** What can't be answered of what dalbo makes (slice-066). */

Given(
  /^a (?<system>\w+) repo with one commit, and a folder "plain" that's in no repo$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    await commits(repo, "the beginning");
    remembers(told, "plain", plainFolder(told.scene.place, "plain"));
  },
);
When(
  /^I ask "plain" for a checkpoint's state, for what's changed in "a\.md", for the last commit of "main", for the repo's folders, and for what "main" has$/u,
  async (told: Told) => {
    const [{ checkpoints, merges, looks }, { folder }] = [asksOf(told), repoCalled(told, "plain")];
    const main = branchOf("main");
    const all = await Promise.all([
      cameOf(checkpoints.state(folder)),
      cameOf(checkpoints.changed(folder, [checkpointPathSchema.parse("a.md")])),
      cameOf(merges.headOf(folder, main)),
      cameOf(looks.worktrees(folder)),
      cameOf(looks.branchHas(folder, main, main)),
    ]);
    came.set(told, all);
  },
);
When(
  /^I ask the repo to try merging the commit "(?<at>[0-9a-f]{40})", which it hasn't$/u,
  async (told: Told, at: StepWord) => {
    const repo = repoOf(told);
    const onto = await headOf(repo);
    const tried = asksOf(told).merges.between(repo.folder, onto, commitSchema.parse(at));
    const one = await cameOf(tried);
    came.set(told, [...came.get(told), one]);
  },
);
Then("the merge isn't said to conflict, nor to have no conflict", (told: Told) => {
  expect(came.get(told).at(-1)?.is).toBe("failed");
});
