import { fileTextSchema } from "dalbo-facts";
import { Given, When } from "quickpickle";
import { expect } from "vitest";
import { type Came, cameOf } from "#tests/helpers/real/asked/attempts.ts";
import { came } from "#tests/helpers/real/asked/keeps.ts";
import type { Asks } from "#tests/helpers/real/asks.ts";
import { losesCommit } from "#tests/helpers/real/made/wrong.ts";
import { writes } from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  commitOf,
  commitsAs,
  repoOf,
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

/** What can't be answered of what's committed (slice-066). */

Given(
  /^a (?<system>\w+) repo on "main" with three commits, whose last two have been taken out of its own files, though "main" still names the last$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    for (const name of ["first", "second", "third"]) {
      writes(repo, "a.txt", `${name}\n`);
      await commitsAs(told, repo, name);
    }
    await losesCommit(repo, commitOf(told, "second"));
    await losesCommit(repo, commitOf(told, "third"));
  },
);
type Asked = (asks: Asks, told: Told) => Promise<Came>;
const cwdOf = (told: Told) => repoOf(told).folder;
const QUESTIONS: ReadonlyMap<StepWord, Asked> = new Map<StepWord, Asked>([
  ["which repo it is", ({ history }, told) => cameOf(history.whichRepo(cwdOf(told)))],
  [
    `whether "main" has been at its last commit but one`,
    ({ history }, told) =>
      cameOf(history.beenAt(cwdOf(told), branchOf("main"), commitOf(told, "second"))),
  ],
  [
    `where this folder parted from "main"`,
    ({ history }, told) => cameOf(history.partedFrom(cwdOf(told), branchOf("main"))),
  ],
  [
    "where this folder left its last commit",
    ({ history }, told) => cameOf(history.leftAt(cwdOf(told), commitOf(told, "third"))),
  ],
  [
    "what was said up to its last commit, since its first",
    ({ history }, told) =>
      cameOf(history.said(cwdOf(told), commitOf(told, "first"), commitOf(told, "third"))),
  ],
  ["its own line", ({ history }, told) => cameOf(history.steps(cwdOf(told), null))],
  [
    `whether "main" has "a.txt"`,
    ({ history }, told) => cameOf(history.has(cwdOf(told), branchOf("main"), pathOf("a.txt"))),
  ],
  [
    `whether "a.txt" ever held "first", up to its last commit`,
    ({ depths }, told) =>
      cameOf(
        depths.everHeld(cwdOf(told), {
          upTo: commitOf(told, "third"),
          path: pathOf("a.txt"),
          words: fileTextSchema.parse("first"),
        }),
      ),
  ],
]);
When("I ask it:", async (told: Told, table: Table) => {
  const asked = columnOf(table, "question").map((question) => meant(QUESTIONS, question));
  expect(asked).toHaveLength(QUESTIONS.size);
  await came.from(told, Promise.all(asked.map((asks) => asks(asksOf(told), told))));
});
