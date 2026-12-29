import type { FilePath } from "dalbo-facts";
import { commitSchema } from "dalbo-facts";
import { checkpointPathSchema } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { cameOf, cameOfAll } from "#tests/helpers/real/asked/attempts.ts";
import { came, was } from "#tests/helpers/real/asked/keeps.ts";
import { BOTH } from "#tests/helpers/real/made/stopped.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { commits, headOf, plainFolder, type Repo, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, begins, kept, remembers, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { branchOf, cellOf, meant, type StepWord, type Table } from "#tests/helpers/real/words.ts";

/** Merges tried, and what can't be answered of what's made (slice-066). */

const OTHER = "other.txt";
const CHANGES: ReadonlyMap<StepWord, StepWord> = new Map<StepWord, StepWord>([
  [`a line of "both.txt" that "main" changed too`, BOTH],
  [`"other.txt", which "main" hasn't touched`, OTHER],
]);
Given(
  /^a (?<system>\w+) repo on "main", with these branches from its first commit:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const repo = await begins(told, system);
    for (const file of [BOTH, OTHER, "mine.txt", "forward.txt"]) writes(repo, file, "was\n");
    const first = await commits(repo, "the beginning");
    for (const row of table.hashes()) {
      const file = meant(CHANGES, cellOf(row, `what it changed, beside "main"`));
      await repo.git("switch", "--quiet", "--create", cellOf(row, "branch"), first);
      writes(repo, file, "them\n");
      await commits(repo, "theirs");
    }
    await repo.git("switch", "--quiet", "main");
    writes(repo, BOTH, "us\n");
    await commits(repo, "ours");
  },
);
Given(
  "in its folder a file changed, one put forward to be committed, and a new one",
  async (told: Told) => {
    const repo = repoOf(told);
    writes(repo, "forward.txt", "put forward\n");
    await repo.git("add", "forward.txt");
    writes(repo, "mine.txt", "changed\n");
    writes(repo, "new.txt", "new\n");
  },
);
const conflicts = kept<Readonly<Record<StepWord, readonly FilePath[]>>>("what conflicts");
const tries = async (told: Told, repo: Repo, name: StepWord): Promise<readonly FilePath[]> => {
  const { merges } = asksOf(told);
  const onto = await merges.headOf(repo.folder, branchOf("main"));
  const head = await merges.headOf(repo.folder, branchOf(name));
  if (onto === null || head === null) throw new Error(`no commit is said for main or ${name}`);
  return merges.between(repo.folder, onto, head);
};
When(/^I try merging "clash" into "main", and then "apart"$/u, async (told: Told) => {
  const repo = repoOf(told);
  was.set(told, await asItIs(repo));
  const [clash, apart] = [await tries(told, repo, "clash"), await tries(told, repo, "apart")];
  conflicts.set(told, { clash, apart });
});
Then(
  /^"clash" conflicts in "both\.txt" and nowhere else, and "apart" conflicts nowhere$/u,
  (told: Told) => {
    expect(conflicts.get(told)).toStrictEqual({ clash: [BOTH], apart: [] });
  },
);
Then("no merge is stopped there", async (told: Told) => {
  const { folder } = repoOf(told);
  await expect(asksOf(told).conflicts.inConflict(folder)).resolves.toBeNull();
  await expect(asksOf(told).folder.unsettled(folder)).resolves.toBe(false);
});

Given(
  /^a (?<system>\w+) repo with one commit, and a folder "plain" that's in no repo$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    await commits(repo, "the beginning");
    remembers(told, plainFolder(told.scene.place, "plain"), "plain");
  },
);
When(
  /^I ask "plain" for a checkpoint's state, for what's changed in "a\.md", for the last commit of "main", for the repo's folders, and for what "main" has$/u,
  async (told: Told) => {
    const [{ checkpoints, merges, looks }, { folder }] = [asksOf(told), repoOf(told, "plain")];
    const main = branchOf("main");
    const all = await cameOfAll([
      checkpoints.state(folder),
      checkpoints.changed(folder, [checkpointPathSchema.parse("a.md")]),
      merges.headOf(folder, main),
      looks.worktrees(folder),
      looks.branchHas(folder, main, main),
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
