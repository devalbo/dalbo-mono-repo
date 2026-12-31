import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { BOTH, mergeStopped } from "#tests/helpers/real/made/stopped.ts";
import { newPlace } from "#tests/helpers/real/place.ts";
import { newRepo, personSets, type Repo, textIn } from "#tests/helpers/real/repo.ts";
import { asksIn, isOf, kept, remembers, repoCalled, type Told } from "#tests/helpers/real/scene.ts";
import { cellOf, meant, quoted, type StepWord, type Table } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** A merge by line, marked as a merge that has stopped there is (slice-066). */

const STYLE = "merge.conflictStyle";
/** Each in a place of its own, since what a person's settings say is another thing for each. */
const LAID_OUT: ReadonlyMap<StepWord, (repo: Repo) => Promise<void>> = new Map<
  StepWord,
  (repo: Repo) => Promise<void>
>([
  ["nobody has said", () => Promise.resolve()],
  [
    "a person's settings say to show what the lines were before, too",
    ({ place }) => personSets(place, { [STYLE]: "diff3" }),
  ],
  [
    "the repo's own settings say so, and the person's say not to",
    async ({ place, git }) => {
      await personSets(place, { [STYLE]: "merge" });
      await git("config", "--local", STYLE, "diff3");
    },
  ],
]);
Given(
  /^these (?<system>\w+) repos, in each a merge stopped with "both\.txt" in conflict:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    isOf(told, system);
    for (const row of table.hashes()) {
      const name = cellOf(row, "repo");
      const repo = await newRepo(newPlace(), "repo");
      await meant(LAID_OUT, cellOf(row, "how its marks are to be laid out"))(repo);
      await mergeStopped(repo);
      remembers(told, name, repo);
    }
  },
);
const merged = kept<ReadonlyMap<StepWord, StepWord>>("each merged by line");
When(
  /^I ask each what's in conflict, and merge the three texts of "both\.txt" by line there$/u,
  async (told: Told) => {
    const texts = told.scene.repos
      .all()
      .map(async ([name, repo]): Promise<readonly [StepWord, StepWord]> => {
        const { conflicts } = asksIn(told, repo.place);
        const found = await valueOf(conflicts.inConflict(repo.folder));
        const versions = found?.find(({ file }) => file === BOTH)?.versions;
        if (versions === undefined || versions === null) throw new Error(`${name} has no conflict`);
        const { base, ours, theirs } = versions;
        const sides = { base: base.text, ours: ours.text, theirs: theirs.text };
        const { text } = await valueOf(conflicts.mergedByLine(repo.folder, sides));
        return [name, text];
      });
    const all = await Promise.all(texts);
    merged.set(told, new Map(all));
  },
);
const withoutNames = (text: StepWord): StepWord =>
  text.replaceAll(/^(?<mark><{7}|\|{7}|>{7}) .*$/gmu, "$<mark>");
Then(
  /^in each the text I'm given is the one that "both\.txt" has in the folder, but for the names after the marks$/u,
  (told: Told) => {
    expect(merged.get(told).size).toBe(3);
    for (const [name, text] of merged.get(told))
      expect(withoutNames(text)).toBe(withoutNames(textIn(repoCalled(told, name), BOTH)));
  },
);
Then(
  /^(?<shown>"person's" and "its-own") show what the lines were before, and "usual" doesn't$/u,
  (told: Told, shown: StepWord) => {
    const showing = [...merged.get(told)]
      .filter(([, text]) => text.includes("|||||||") && text.includes("was\n"))
      .map(([name]) => name);
    expect(showing).toStrictEqual(quoted(shown));
  },
);
