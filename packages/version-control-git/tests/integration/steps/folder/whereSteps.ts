import { basename, join } from "node:path";
import type { Commit } from "dalbo-facts";
import type { OnBranch } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { holdsTable } from "#tests/helpers/real/asked/keeps.ts";
import {
  IN_NO_REPO,
  inNoRepo,
  INSIDE,
  type Makes,
  makesInside,
  onBranch,
} from "#tests/helpers/real/made/folders.ts";
import { headOf, type Repo } from "#tests/helpers/real/repo.ts";
import { asksOf, isOf, kept, remembers, type Told } from "#tests/helpers/real/scene.ts";
import { cellOf, meant, pathOf, type StepWord, type Table } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Where a folder is: its branch, its top and its commit (slice-066). */

const FOLDERS: ReadonlyMap<StepWord, Makes> = new Map<StepWord, Makes>([
  [`a repo on the branch "slice-001"`, onBranch("slice-001")],
  [`a repo on the branch "feat/x#1", a name dalbo refuses`, onBranch("feat/x#1")],
  [
    "a repo at its commit, on no branch",
    async (told, name) => {
      const repo = await onBranch("main")(told, name);
      await repo.git("switch", "--quiet", "--detach");
      return repo;
    },
  ],
  [IN_NO_REPO, inNoRepo],
]);
Given(
  /^these folders, each with a folder "inside" in it, and each (?<system>\w+) repo with one commit:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    isOf(told, system);
    for (const row of table.hashes()) {
      const name = cellOf(row, "folder");
      const makes = meant(FOLDERS, cellOf(row, "what it is"));
      const repo = await makes(told, name);
      makesInside(repo);
      remembers(told, name, repo);
    }
  },
);

interface Where {
  readonly branch: StepWord;
  readonly top: StepWord;
  readonly at: Commit | null;
}
const branchSaid = (on: OnBranch | null): StepWord => {
  if (on === null) return "none";
  return on.is === "named" ? `${on.branch}, by its name` : `${on.words}, in words alone`;
};
/** Its commit is asked of a repo alone. */
const whereIs = async (told: Told, repo: Repo): Promise<Where> => {
  const { folder } = asksOf(told);
  const inside = pathOf(join(repo.folder, INSIDE));
  const [branch, top] = await Promise.all([
    valueOf(folder.onBranch(inside)),
    valueOf(folder.top(inside)),
  ]);
  const said = branchSaid(branch);
  if (top === null) return { branch: said, top: "none", at: null };
  const at = await valueOf(folder.at(inside));
  return { branch: said, top: basename(top), at };
};
/** The rows of the scenario's own table, held to what was told. */
const holdsWhere =
  (found: ReadonlyMap<StepWord, Where>) =>
  (table: Table): void => {
    const said = [...found].map(([folder, { branch, top }]) => ({ folder, branch, top }));
    expect(said).toStrictEqual(table.hashes());
  };
const where = kept<ReadonlyMap<StepWord, Where>>("where each folder is");
When(
  /^I ask in each one's "inside" which branch it's on and where its top is, and in each repo's which commit it's at$/u,
  async (told: Told) => {
    const found = new Map<StepWord, Where>();
    for (const [name, repo] of told.scene.repos.all()) {
      const itsOwn = await whereIs(told, repo);
      found.set(name, itsOwn);
    }
    where.set(told, found);
    holdsTable.set(told, holdsWhere(found));
  },
);
Then("each repo is at its own commit", async (told: Told) => {
  const repos = told.scene.repos.all().filter(([name]) => name !== "plain");
  const heads = await Promise.all(repos.map(([, repo]) => headOf(repo)));
  const said = repos.map(([name]) => where.get(told).get(name)?.at);
  expect(said).toStrictEqual(heads);
  expect(new Set(said).size).toBe(repos.length);
});
