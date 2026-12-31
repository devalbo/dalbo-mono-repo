import { EVERYWHERE } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import type { Asks } from "#tests/helpers/real/asks.ts";
import { commits, headOf, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, begins, kept, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import {
  branchOf,
  columnOf,
  meant,
  pathOf,
  type StepWord,
  type Table,
  yesOrNo,
} from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** A path taken as it's written (slice-066). */

/** What an answer is, a word for each thing in it. */
type Said = readonly StepWord[];
const textOf = (file: StepWord): StepWord => `the text of ${file}\n`;

const names = kept<Said>("the files' names");
Given(
  /^a (?<system>\w+) repo that has committed these files, and each has since been changed in the folder:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const files = columnOf(table, "file");
    const repo = await begins(told, system);
    names.set(told, files);
    for (const file of files) writes(repo, file, textOf(file));
    await commits(repo, "the beginning");
    for (const file of files) writes(repo, file, `not ${textOf(file)}`);
  },
);

type Asked = (asks: Asks, told: Told) => Promise<Said>;
const changed =
  (within: Said, but: Said): Asked =>
  async ({ folder }, told) => {
    const asked = {
      ...EVERYWHERE,
      within: within.map((path) => pathOf(path)),
      but: but.map((path) => pathOf(path)),
    };
    const found = await valueOf(folder.changed(repoOf(told).folder, asked));
    return found.toSorted();
  };
const QUESTIONS: ReadonlyMap<StepWord, Asked> = new Map<StepWord, Asked>([
  ["what's changed, everywhere", changed([], [])],
  [`what's changed within "[id].ts"`, changed(["[id].ts"], [])],
  [`what's changed everywhere but "*.md"`, changed([], ["*.md"])],
  [`what's changed within ":(top)notes.txt" and "-v"`, changed([":(top)notes.txt", "-v"], [])],
  [
    `whether "?.ts" is kept`,
    async ({ folder }, told) => {
      const isKept = await valueOf(folder.keeps(repoOf(told).folder, pathOf("?.ts")));
      return [yesOrNo(isKept)];
    },
  ],
  [
    `whether the branch has "?.ts"`,
    async ({ history }, told) => {
      const has = await valueOf(history.has(repoOf(told).folder, branchOf("main"), pathOf("?.ts")));
      return [yesOrNo(has)];
    },
  ],
  [
    `the text of "[id].ts" as it was committed`,
    async ({ history }, told) => {
      const repo = repoOf(told);
      const head = await headOf(repo);
      const texts = await valueOf(history.textsAt(repo.folder, head, [pathOf("[id].ts")]));
      return texts.map((text) => text ?? "not there");
    },
  ],
]);
const answers = kept<readonly Said[]>("answers in order");
When("I ask:", async (told: Told, table: Table) => {
  const asked = columnOf(table, "question").map((question) => meant(QUESTIONS, question));
  await answers.from(told, Promise.all(asked.map((asks) => asks(asksOf(told), told))));
});

const ANSWERS: ReadonlyMap<StepWord, (all: Said) => Said> = new Map<StepWord, (all: Said) => Said>([
  ["all nine, each by the name it's written by", (all) => all],
  ["[id].ts, and no other", () => ["[id].ts"]],
  [`all but *.md, "read me.md" among them`, (all) => all.filter((file) => file !== "*.md")],
  [":(top)notes.txt and -v, and no other", () => ["-v", ":(top)notes.txt"]],
  ["no", () => ["no"]],
  ["the text committed as [id].ts, not i.ts's", () => [textOf("[id].ts")]],
]);
Then("I'm answered, in the same order:", (told: Told, table: Table) => {
  const all = names.get(told).toSorted();
  expect(all).toHaveLength(9);
  const expected = columnOf(table, "answer").map((answer) => meant(ANSWERS, answer)(all));
  expect(answers.get(told)).toStrictEqual(expected);
});
