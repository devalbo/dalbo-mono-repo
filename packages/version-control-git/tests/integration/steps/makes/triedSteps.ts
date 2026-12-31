import type { FilePath } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { was } from "#tests/helpers/real/asked/keeps.ts";
import { BOTH } from "#tests/helpers/real/made/stopped.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { commits, type Repo, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, begins, kept, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { branchOf, cellOf, meant, type StepWord, type Table } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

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
  const onto = await valueOf(merges.headOf(repo.folder, branchOf("main")));
  const head = await valueOf(merges.headOf(repo.folder, branchOf(name)));
  if (onto === null || head === null) throw new Error(`no commit is said for main or ${name}`);
  return valueOf(merges.between(repo.folder, onto, head));
};
When(/^I try merging "clash" into "main", and then "apart"$/u, async (told: Told) => {
  const repo = repoOf(told);
  await was.from(told, asItIs(repo));
  const clash = await tries(told, repo, "clash");
  const apart = await tries(told, repo, "apart");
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
  await expect(valueOf(asksOf(told).conflicts.inConflict(folder))).resolves.toBeNull();
  await expect(valueOf(asksOf(told).folder.unsettled(folder))).resolves.toBe(false);
});
