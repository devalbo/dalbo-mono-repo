import { mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import type { Commit } from "dalbo-facts";
import type { OnBranch } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import {
  mergeStopped,
  pickStopped,
  revertStopped,
  settles,
} from "#tests/helpers/real/made/stopped.ts";
import {
  anotherFolder,
  commits,
  headOf,
  isThere,
  newRepo,
  ownFile,
  plainFolder,
  type Repo,
  writes,
} from "#tests/helpers/real/repo.ts";
import { asksOf, isOf, kept, remembers, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import {
  cellOf,
  columnOf,
  meant,
  pathOf,
  quoted,
  type StepWord,
  type Table,
} from "#tests/helpers/real/words.ts";

/** Where a folder is: its branch, its top, its commit, and whether something has stopped there (slice-066). */

type Makes = (told: Told, name: StepWord) => Promise<Repo> | Repo;
const PLAIN = "a folder that's in no repo";
const INSIDE = "inside";

/** A repo with one commit of its own, on a branch that a person may give any name. */
const onBranch =
  (branch: StepWord): Makes =>
  async ({ scene }, name) => {
    const repo = await newRepo(scene.place, name, branch);
    writes(repo, "a.txt", `${name}'s\n`);
    await commits(repo, `the beginning of ${name}`);
    return repo;
  };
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
  [PLAIN, ({ scene }, name) => plainFolder(scene.place, name)],
]);
Given(
  /^these folders, each with a folder "inside" in it, and each (?<system>\w+) repo with one commit:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    isOf(told, system);
    for (const row of table.hashes()) {
      const name = cellOf(row, "folder");
      const repo = await meant(FOLDERS, cellOf(row, "what it is"))(told, name);
      mkdirSync(join(repo.folder, INSIDE));
      remembers(told, repo, name);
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
  const [branch, top] = [await folder.onBranch(inside), await folder.top(inside)];
  const at = top === null ? null : await folder.at(inside);
  return { branch: branchSaid(branch), top: top === null ? "none" : basename(top), at };
};
const where = kept<ReadonlyMap<StepWord, Where>>("where each folder is");
When(
  /^I ask in each one's "inside" which branch it's on and where its top is, and in each repo's which commit it's at$/u,
  async (told: Told) => {
    const found = new Map<StepWord, Where>();
    for (const [name, repo] of told.scene.repos) found.set(name, await whereIs(told, repo));
    where.set(told, found);
  },
);
Then("I'm told where each is:", () => {});
Then("each repo is at its own commit", async (told: Told) => {
  const repos = [...told.scene.repos].filter(([name]) => name !== "plain");
  const heads = await Promise.all(repos.map(([, repo]) => headOf(repo)));
  const said = repos.map(([name]) => where.get(told).get(name)?.at);
  expect(said).toStrictEqual(heads);
  expect(new Set(said).size).toBe(repos.length);
});
/** The rows of the scenario's own table, held to what was told. */
export const isWhereTold = (told: Told, table: Table): void => {
  for (const row of table.hashes()) {
    const { branch, top } = where.get(told).get(cellOf(row, "folder")) ?? {};
    expect({ branch, top }).toStrictEqual({ branch: cellOf(row, "branch"), top: cellOf(row, "top") });
  }
};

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
      const repo = remembers(told, await newRepo(told.scene.place, name), name);
      await meant(DOING, cellOf(row, "what was being done there"))(repo);
    }
  },
);
/** The names of those that aren't settled. */
const unsettledOf = async (told: Told): Promise<readonly StepWord[]> => {
  const repos = [...told.scene.repos];
  const are = await Promise.all(
    repos.map(([, { folder }]) => asksOf(told).folder.unsettled(folder)),
  );
  return repos.map(([name]) => name).filter((_name, at) => are[at] === true);
};
const unsettled = kept<readonly (readonly StepWord[])[]>("which aren't settled");
When(
  "I ask of each whether something isn't settled, then settle and commit the last three, and ask again",
  async (told: Told) => {
    const once = await unsettledOf(told);
    for (const repo of [...told.scene.repos.values()].slice(1)) await settles(repo);
    const twice = await unsettledOf(told);
    unsettled.set(told, [once, twice]);
  },
);
Then(
  /^the first time (?<names>.+) aren't settled, and "at-rest" is$/u,
  (told: Told, names: StepWord) => {
    expect(unsettled.get(told)[0]).toStrictEqual(quoted(names));
    expect([...told.scene.repos.keys()]).toStrictEqual(["at-rest", ...quoted(names)]);
  },
);
Then("the second time all four are settled", (told: Told) => {
  expect(unsettled.get(told)[1]).toStrictEqual([]);
});

const BY_FILES: ReadonlyMap<StepWord, Makes> = new Map<StepWord, Makes>([
  ["a git repo on a branch", onBranch("main")],
  [
    "one on a branch, after the system has packed its own files away",
    async (told, name) => {
      const repo = await onBranch("main")(told, name);
      await repo.git("pack-refs", "--all");
      await repo.git("gc", "--quiet");
      const loose = await ownFile(repo, "refs/heads/main");
      expect(isThere({ ...repo, folder: pathOf("/") }, loose)).toBe(false);
      return repo;
    },
  ],
  [
    `another folder of "ordinary"'s repo, on a branch of its own, one commit on`,
    async (told, name) => {
      const repo = await anotherFolder(repoOf(told, "ordinary"), name, "main");
      await commits(repo, "one commit on");
      return repo;
    },
  ],
  [
    "one at an earlier commit, on no branch",
    async (told, name) => {
      const repo = await onBranch("main")(told, name);
      await commits(repo, "a later one");
      await repo.git("switch", "--quiet", "--detach", "HEAD~1");
      return repo;
    },
  ],
  [PLAIN, ({ scene }, name) => plainFolder(scene.place, name)],
]);
Given(
  /^these (?<system>\w+) folders, each repo's last commit another one:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    isOf(told, system);
    for (const row of table.hashes()) {
      const name = cellOf(row, "folder");
      const repo = await meant(BY_FILES, cellOf(row, "what it is"))(told, name);
      remembers(told, repo, name);
    }
  },
);
type At = ReadonlyMap<StepWord, Commit | null>;
const asked = kept<At>("each repo's commit");
const read = kept<At>("each repo's commit by its files");
When(
  "I ask each repo which commit it's at, and read the same from the system's files in all five",
  async (told: Told) => {
    const { folder, depths } = asksOf(told);
    const all = [...told.scene.repos];
    const repos = all.filter(([name]) => name !== "plain");
    const heads = await Promise.all(repos.map(([, repo]) => folder.at(repo.folder)));
    const files = await Promise.all(all.map(([, repo]) => depths.atByFiles(repo.folder)));
    asked.set(told, new Map(repos.map(([name], at) => [name, heads[at] ?? null])));
    read.set(told, new Map(all.map(([name], at) => [name, files[at] ?? null])));
  },
);
Then(/^the two are the same commit in (?<names>.+)$/u, async (told: Told, names: StepWord) => {
  for (const name of quoted(names)) {
    const head = await headOf(repoOf(told, name));
    expect([asked.get(told).get(name), read.get(told).get(name)]).toStrictEqual([head, head]);
  }
  expect([...asked.get(told).keys()]).toStrictEqual(quoted(names));
});
Then(/^"ordinary" and "second" are at two different commits$/u, (told: Told) => {
  expect(read.get(told).get("ordinary")).not.toBe(read.get(told).get("second"));
});
Then(/^"plain" has none by its files, and nothing fails$/u, (told: Told) => {
  expect(read.get(told).get("plain")).toBeNull();
});
export const FOLDER_COLUMN = columnOf;
