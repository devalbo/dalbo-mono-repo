import { EVERYWHERE, type FileChanged } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { first } from "#tests/helpers/real/asked/keeps.ts";
import { does, tenLines } from "#tests/helpers/real/made/deeds.ts";
import { BOTH, mergeStopped } from "#tests/helpers/real/made/stopped.ts";
import {
  commits,
  ignores,
  isThere,
  personSets,
  takesAway,
  writes,
} from "#tests/helpers/real/repo.ts";
import { asksOf, begins, isOf, kept, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import {
  cellOf,
  columnOf,
  pathOf,
  quoted,
  type StepWord,
  type Table,
} from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Which files a folder has, which of them aren't as committed, and which of their lines (slice-066). */

Given(
  /^a (?<system>\w+) repo that has committed (?<files>"[^"]+"(?:(?:, | and )"[^"]+")*)$/u,
  async (told: Told, system: StepWord, files: StepWord) => {
    const repo = await begins(told, system);
    for (const file of quoted(files)) writes(repo, file, tenLines(file));
    await commits(repo, "the beginning");
  },
);
Given(/^its own settings ignore each file that ends in "\.log"$/u, (told: Told) =>
  ignores(repoOf(told), "*.log"),
);
Given(/^a merge has stopped there, with "both\.txt" in conflict$/u, (told: Told) =>
  mergeStopped(repoOf(told)),
);
Given(
  /^I've made the files "new\.txt" and "noise\.log", and taken "taken-away\.txt" off the disk$/u,
  (told: Told) => {
    const repo = repoOf(told);
    writes(repo, "new.txt", "new\n");
    writes(repo, "noise.log", "noise\n");
    takesAway(repo, "taken-away.txt");
  },
);
const FIVE = [BOTH, "kept.txt", "taken-away.txt", "new.txt", "noise.log"];
const given = kept<readonly StepWord[]>("the files there");
const areKept = kept<readonly StepWord[]>("those that are kept");
When("I ask which files it has, and of each of the five whether it's kept", async (told: Told) => {
  const [{ folder }, { folder: cwd }] = [asksOf(told), repoOf(told)];
  const files = await valueOf(folder.files(cwd));
  given.set(told, files);
  const kepts = await Promise.all(FIVE.map((file) => valueOf(folder.keeps(cwd, pathOf(file)))));
  areKept.set(
    told,
    FIVE.filter((_file, at) => kepts[at] === true),
  );
});
Then("I'm given these files, each once, and no other:", (told: Told, table: Table) => {
  expect(given.get(told).toSorted()).toStrictEqual(columnOf(table, "file"));
  expect(isThere(repoOf(told), "taken-away.txt")).toBe(false);
});
Then(
  /^(?<files>"both.+) are kept, and (?<others>.+) aren't$/u,
  (told: Told, files: StepWord, others: StepWord) => {
    expect(areKept.get(told)).toStrictEqual(quoted(files));
    expect([...quoted(files), ...quoted(others)]).toStrictEqual(FIVE);
  },
);

Given(
  /^a person's (?<system>\w+) settings hide new files, and show a moved file by its new name alone$/u,
  async (told: Told, system: StepWord) => {
    isOf(told, system);
    await personSets(told.scene.place, {
      "status.showUntrackedFiles": "no",
      "status.renames": "true",
      "diff.renames": "true",
    });
  },
);
Given("there, not committed:", async (told: Told, table: Table) => {
  for (const row of table.hashes())
    await does(repoOf(told), cellOf(row, "file"), cellOf(row, "what I did"));
});
const changed = kept<readonly (readonly StepWord[])[]>("what's changed");
When(
  "I ask what's changed everywhere, and then the same with what's ignored too",
  async (told: Told) => {
    const [{ folder }, { folder: cwd }] = [asksOf(told), repoOf(told)];
    const once = await valueOf(folder.changed(cwd, EVERYWHERE));
    const twice = await valueOf(folder.changed(cwd, { ...EVERYWHERE, ignoredToo: true }));
    changed.set(told, [once.toSorted(), twice.toSorted()]);
  },
);
const firstTime = kept<readonly StepWord[]>("those of the first time");
Then(/^the first time I'm given (?<files>.+), and no other$/u, (told: Told, files: StepWord) => {
  firstTime.set(told, quoted(files));
  expect(changed.get(told)[0]).toStrictEqual(quoted(files));
});
Then(
  /^the second time I'm given those and (?<more>.+), and no other$/u,
  (told: Told, more: StepWord) => {
    const all = [...firstTime.get(told), ...quoted(more)].toSorted();
    expect(changed.get(told)[1]).toStrictEqual(all);
  },
);

Given(
  /^a (?<system>\w+) repo whose first commit has "ten-lines\.txt", "picture\.bin", "gone\.txt" and "old-name\.txt", ten lines in each but the picture$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    for (const file of ["ten-lines.txt", "gone.txt", "old-name.txt"])
      writes(repo, file, tenLines(file));
    writes(repo, "picture.bin", "a picture\0of nothing\0");
    const commit = await commits(repo, "the beginning");
    first.set(told, commit);
  },
);
Given("since then, some of it committed and some not:", async (told: Told, table: Table) => {
  const repo = repoOf(told);
  const [done, open] = ["yes", "no"].map((is) =>
    table.hashes().filter((row) => cellOf(row, "committed") === is),
  );
  for (const row of done ?? []) await does(repo, cellOf(row, "file"), cellOf(row, "what I did"));
  await commits(repo, "since then");
  for (const row of open ?? []) await does(repo, cellOf(row, "file"), cellOf(row, "what I did"));
});
const since = kept<readonly FileChanged[]>("what has changed since");
When("I ask what has changed since the first commit", async (told: Told) => {
  const files = await valueOf(asksOf(told).changedSince(repoOf(told).folder, first.get(told)));
  since.set(told, files);
});
const linesSaid = ({ lines }: FileChanged): StepWord =>
  typeof lines === "string" ? lines : lines.join(", ");
Then("I'm given these files, and no other:", (told: Told, table: Table) => {
  const said = since.get(told).map((file) => `${file.path}: ${linesSaid(file)}`);
  const rows = table.hashes().map((row) => `${cellOf(row, "file")}: ${cellOf(row, "lines")}`);
  expect(said.toSorted()).toStrictEqual(rows.toSorted());
});
