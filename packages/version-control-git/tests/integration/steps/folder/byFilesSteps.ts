import { existsSync } from "node:fs";
import type { Commit } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { IN_NO_REPO, inNoRepo, type Makes, onBranch } from "#tests/helpers/real/made/folders.ts";
import { anotherFolder, commits, headOf, ownFile } from "#tests/helpers/real/repo.ts";
import { asksOf, isOf, kept, remembers, repoCalled, type Told } from "#tests/helpers/real/scene.ts";
import { cellOf, meant, quoted, type StepWord, type Table } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** The commit a folder is at, by the system's own files (slice-066). */

const BY_FILES: ReadonlyMap<StepWord, Makes> = new Map<StepWord, Makes>([
  ["a git repo on a branch", onBranch("main")],
  [
    "one on a branch, after the system has packed its own files away",
    async (told, name) => {
      const repo = await onBranch("main")(told, name);
      await repo.git("pack-refs", "--all");
      await repo.git("gc", "--quiet");
      const loose = await ownFile(repo, "refs/heads/main");
      if (existsSync(loose)) throw new Error(`${loose} wasn't packed away`);
      return repo;
    },
  ],
  [
    `another folder of "ordinary"'s repo, on a branch of its own, one commit on`,
    async (told, name) => {
      const repo = await anotherFolder(repoCalled(told, "ordinary"), name, "main");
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
  [IN_NO_REPO, inNoRepo],
]);
Given(
  /^these (?<system>\w+) folders, each repo's last commit another one:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    isOf(told, system);
    for (const row of table.hashes()) {
      const name = cellOf(row, "folder");
      const makes = meant(BY_FILES, cellOf(row, "what it is"));
      const repo = await makes(told, name);
      remembers(told, name, repo);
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
    const all = told.scene.repos.all();
    const repos = all.filter(([name]) => name !== "plain");
    const heads = await Promise.all(repos.map(([, repo]) => valueOf(folder.at(repo.folder))));
    const files = await Promise.all(all.map(([, repo]) => depths.atByFiles(repo.folder)));
    asked.set(told, new Map(repos.map(([name], at) => [name, heads[at] ?? null])));
    read.set(told, new Map(all.map(([name], at) => [name, files[at] ?? null])));
  },
);
Then(/^the two are the same commit in (?<names>.+)$/u, async (told: Told, names: StepWord) => {
  for (const name of quoted(names)) {
    const head = await headOf(repoCalled(told, name));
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
