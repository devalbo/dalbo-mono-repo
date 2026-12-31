import { type FileText, fileTextSchema } from "dalbo-facts";
import type { History, ValuesOf } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { first, holdsTable } from "#tests/helpers/real/asked/keeps.ts";
import { commits, personSets, type Repo, writes } from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  commitOf,
  commitsAs,
  isOf,
  kept,
  repoOf,
  type Told,
} from "#tests/helpers/real/scene.ts";
import {
  cellOf,
  columnOf,
  pathOf,
  quoted,
  type StepWord,
  type Table,
  yesOrNo,
} from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Files as they were at a commit, and what one has ever had in it (slice-066). */

Given(
  /^a person's (?<system>\w+) settings end each line of a file as Windows does$/u,
  async (told: Told, system: StepWord) => {
    isOf(told, system);
    await personSets(told.scene.place, { "core.autocrlf": "true", "core.eol": "crlf" });
  },
);
const TWO_LINES = "one  \t\ntwo\n";
/** A text by what a table says of it. */
const textBy = (said: StepWord): StepWord => {
  if (said === "two lines, the first ending in two spaces and a tab") return TWO_LINES;
  const [text = ""] = quoted(said);
  if (said === `"${text}", with no new line at its end`) return text;
  if (said === `"${text}", and a new line`) return `${text}\n`;
  throw new Error(`no step knows what this is: ${said}`);
};
const texts = kept<ReadonlyMap<StepWord, StepWord>>("the first commit's files");
Given(
  /^a (?<system>\w+) repo whose first commit has these files:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const repo = await begins(told, system);
    const files = table
      .hashes()
      .map((row): readonly [StepWord, StepWord] => [
        cellOf(row, "file"),
        textBy(cellOf(row, "its text")),
      ]);
    for (const [file, text] of files) writes(repo, file, text);
    texts.set(told, new Map(files));
    await first.from(told, commits(repo, "the beginning"));
  },
);
Given(
  "each of them has been changed and committed since, and changed again in the folder",
  async (told: Told) => {
    const [repo, files] = [repoOf(told), [...texts.get(told).keys()]];
    for (const file of files) writes(repo, file, "since\n");
    await commits(repo, "since");
    for (const file of files) writes(repo, file, "now\n");
  },
);
/** The hash that the first commit has a file by. */
const hashIn = (told: Told, file: StepWord): Promise<StepWord> =>
  repoOf(told).git("--no-replace-objects", "rev-parse", `${first.get(told)}:${file}`);
Given(
  /^the system has been told to show other words in place of what the first commit has as "docs\/b\.md"$/u,
  async (told: Told) => {
    const repo = repoOf(told);
    writes(repo, "../other-words", "other words\n");
    const other = await repo.git("hash-object", "-w", "--no-filters", "../other-words");
    const its = await hashIn(told, "docs/b.md");
    await repo.git("replace", its, other);
    // The system does show them, to whoever asks it plainly.
    await expect(repo.git("cat-file", "blob", its)).resolves.toBe("other words");
  },
);
const files = kept<Awaited<ReturnType<ValuesOf<History>["filesAt"]>>>("a folder's files");
const hash = kept<StepWord>("a text's hash");
When(
  /^I ask for every file in "docs" at the first commit, and for the hash that "docs\/b\.md"'s text would have if it were kept$/u,
  async (told: Told) => {
    const [{ history, depths }, { folder }] = [asksOf(told), repoOf(told)];
    await files.from(told, valueOf(history.filesAt(folder, first.get(told), pathOf("docs"))));
    const text = fileTextSchema.parse(texts.get(told).get("docs/b.md"));
    await hash.from(told, valueOf(depths.hashOf(folder, text)));
  },
);
Then(
  /^I'm given (?<names>.+), in that order, each to the byte as it was committed$/u,
  (told: Told, names: StepWord) => {
    const expected = quoted(names).map((path) => ({ path, text: texts.get(told).get(path) }));
    expect(files.get(told)).toStrictEqual(expected);
  },
);
Then("the hash is the one that the first commit has that file by", async (told: Told) => {
  await expect(hashIn(told, "docs/b.md")).resolves.toBe(hash.get(told));
});

Given(
  /^a (?<system>\w+) repo whose first commit has "a\.txt", "z\.txt" and "empty\.txt", the last with nothing in it$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    writes(repo, "a.txt", "a's text 🐿️\n");
    writes(repo, "z.txt", "z's text");
    writes(repo, "empty.txt", "");
    await first.from(told, commits(repo, "the beginning"));
  },
);
Given(/^whose second commit adds "later\.txt"$/u, async (told: Told) => {
  writes(repoOf(told), "later.txt", "later\n");
  await commits(repoOf(told), "later");
});
const inOrder = kept<readonly (FileText | null)[]>("texts in the order asked");
When(
  /^I ask for the texts at the first commit of (?<names>.+) again, in one question$/u,
  async (told: Told, names: StepWord) => {
    const paths = quoted(names).map((path) => pathOf(path));
    const [{ history }, { folder }] = [asksOf(told), repoOf(told)];
    await inOrder.from(told, valueOf(history.textsAt(folder, first.get(told), paths)));
  },
);
Then(
  /^I'm given five answers, in that order: "z\.txt"'s text, not there, an empty text, "a\.txt"'s text, and "z\.txt"'s again$/u,
  (told: Told) => {
    const [z, a] = ["z's text", "a's text 🐿️\n"];
    expect(inOrder.get(told)).toStrictEqual([z, null, "", a, z]);
  },
);

const LIST = "list.txt";
/** Each words a table gives, by how it says that they came. */
const wordsThat = (table: Table, came: StepWord): StepWord => {
  const row = table.hashes().find((each) => cellOf(each, "how they came, and went") === came);
  if (row === undefined) throw new Error(`no words are said to have been ${came}`);
  return cellOf(row, "words");
};
const lists = async (repo: Repo, ...words: readonly StepWord[]): Promise<void> => {
  writes(repo, LIST, ["a list", ...words, ""].join("\n"));
  await commits(repo, "the list");
};
/** A side merged that has put words in and taken them out, and others written as it was: they're in the list still, since a commit that took them out would be found in the merge's place. */
const mergesSide = async (repo: Repo, onSide: StepWord, byMerge: StepWord): Promise<void> => {
  await repo.git("switch", "--quiet", "--create", "side");
  await lists(repo, onSide);
  await lists(repo);
  await repo.git("switch", "--quiet", "main");
  writes(repo, "main.txt", "beside it\n");
  await commits(repo, "beside it");
  await repo.git("merge", "--quiet", "--no-ff", "--no-commit", "side");
  await lists(repo, byMerge);
};
Given(
  /^a (?<system>\w+) repo where "list\.txt" has had these words, and "other\.txt" the words "elsewhere":$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const repo = await begins(told, system);
    writes(repo, "other.txt", "elsewhere\n");
    await lists(repo);
    await lists(repo, wordsThat(table, "put in by one commit, and taken out by the next"));
    await lists(repo);
    await mergesSide(
      repo,
      wordsThat(table, "put in and taken out on a branch that was then merged"),
      wordsThat(table, "in neither side: written as the merge was settled, and taken out since"),
    );
    writes(repo, "main.txt", "the last but one\n");
    await commitsAs(told, repo, "the last but one");
    await lists(repo, wordsThat(table, "put in by the last commit"));
  },
);
When(
  /^I ask whether "list\.txt" ever held each of these, up to the commit before the last$/u,
  (told: Told) => {
    const [{ depths }, { folder }] = [asksOf(told), repoOf(told)];
    const upTo = commitOf(told, "the last but one");
    const held = async (words: StepWord): Promise<StepWord> => {
      const asked = { upTo, path: pathOf(LIST), words: fileTextSchema.parse(words) };
      const is = await valueOf(depths.everHeld(folder, asked));
      return yesOrNo(is);
    };
    holdsTable.set(told, async (table) => {
      const said = await Promise.all(columnOf(table, "words").map((words) => held(words)));
      expect(said).toStrictEqual(columnOf(table, "ever held"));
    });
  },
);
