import { Given, Then, When } from "quickpickle";
import { fileTextSchema } from "dalbo-facts";
import { expect } from "vitest";
import type { Asks } from "#tests/helpers/real/asks.ts";
import { cameOfAll } from "#tests/helpers/real/asked/attempts.ts";
import { answered, asksAll, came, was } from "#tests/helpers/real/asked/keeps.ts";
import { NEVER_HAD, ofHistory } from "#tests/helpers/real/asked/questions.ts";
import { makesAll, type Planned } from "#tests/helpers/real/made/graph.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { losesCommit } from "#tests/helpers/real/made/wrong.ts";
import { cloneOf, commits, writes } from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  commitOf,
  remembers,
  repoOf,
  THE_REPO,
  type Told,
} from "#tests/helpers/real/scene.ts";
import {
  branchOf,
  columnOf,
  meant,
  pathOf,
  type StepWord,
  type Table,
} from "#tests/helpers/real/words.ts";

/** Every question of what's committed, asked while the repo is held, of one that's to be left as it was, and of one that can't answer (slice-066). */

const planned = (
  name: StepWord,
  on: StepWord,
  from: StepWord | null,
  merged: StepWord | null = null,
): Planned => ({ name, on, from, merged, says: `the commit ${name}`, file: `docs/${name}.txt` });
/** "side" merged into "main", which has gone on since. */
const TWO_BRANCHES = [
  planned("A", "main", null),
  planned("S", "side", "A"),
  planned("B", "main", "A"),
  planned("M", "main", "B", "S"),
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
    remembers(told, clone, THE_REPO);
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
  answered.set(told, await asksAll.get(told)());
});
When(/^I ask it each question there is about what's committed: .+$/u, async (told: Told) => {
  asksHistory(told);
  was.set(told, await asItIs(repoOf(told)));
  answered.set(told, await asksAll.get(told)());
});
Then("the text whose hash I asked for isn't kept", async (told: Told) => {
  const [{ depths }, repo] = [asksOf(told), repoOf(told)];
  const hash = await depths.hashOf(repo.folder, NEVER_HAD);
  const { code } = await repo.tries(["cat-file", "-e", hash]);
  expect(code).not.toBe(0);
});

Given(
  /^a (?<system>\w+) repo on "main" with three commits, whose last two have been taken out of its own files, though "main" still names the last$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    for (const name of ["first", "second", "third"]) {
      writes(repo, "a.txt", `${name}\n`);
      told.scene.commits.set(name, await commits(repo, name));
    }
    await losesCommit(repo, commitOf(told, "second"));
    await losesCommit(repo, commitOf(told, "third"));
  },
);
type Asked = (asks: Asks, told: Told) => Promise<unknown>;
const cwdOf = (told: Told) => repoOf(told).folder;
const QUESTIONS: ReadonlyMap<StepWord, Asked> = new Map<StepWord, Asked>([
  ["which repo it is", ({ history }, told) => history.whichRepo(cwdOf(told))],
  [
    `whether "main" has been at its last commit but one`,
    ({ history }, told) => history.beenAt(cwdOf(told), branchOf("main"), commitOf(told, "second")),
  ],
  [
    `where this folder parted from "main"`,
    ({ history }, told) => history.partedFrom(cwdOf(told), branchOf("main")),
  ],
  [
    "where this folder left its last commit",
    ({ history }, told) => history.leftAt(cwdOf(told), commitOf(told, "third")),
  ],
  [
    "what was said up to its last commit, since its first",
    ({ history }, told) =>
      history.said(cwdOf(told), commitOf(told, "first"), commitOf(told, "third")),
  ],
  ["its own line", ({ history }, told) => history.steps(cwdOf(told), null)],
  [
    `whether "main" has "a.txt"`,
    ({ history }, told) => history.has(cwdOf(told), branchOf("main"), pathOf("a.txt")),
  ],
  [
    `whether "a.txt" ever held "first", up to its last commit`,
    ({ depths }, told) =>
      depths.everHeld(cwdOf(told), {
        upTo: commitOf(told, "third"),
        path: pathOf("a.txt"),
        words: fileTextSchema.parse("first"),
      }),
  ],
]);
When("I ask it:", async (told: Told, table: Table) => {
  const asked = columnOf(table, "question").map((question) => meant(QUESTIONS, question));
  expect(asked).toHaveLength(QUESTIONS.size);
  came.set(told, await cameOfAll(asked.map((asks) => asks(asksOf(told), told))));
});
