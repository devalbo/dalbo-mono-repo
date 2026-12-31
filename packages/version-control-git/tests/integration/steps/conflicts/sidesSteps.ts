import type { InConflict } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { BOTH, stopsAt } from "#tests/helpers/real/made/stopped.ts";
import {
  commits,
  newRepo,
  type Repo,
  takesAway,
  textIn,
  writes,
} from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  kept,
  remembers,
  repoCalled,
  repoOf,
  type Told,
} from "#tests/helpers/real/scene.ts";
import { cellOf, pathOf, type StepWord, type Table } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** What's in conflict where a merge has stopped, and texts merged by line (slice-066). */

const NINE = Array.from({ length: 9 }, (_none, at) => `line ${String(at + 2)}\n`).join("");
/** Each row of the scenario's table, by its file: the words here are the table's own, so one that's changed there fails here. */
const IN_CONFLICT = [
  { file: BOTH, was: `"was"`, ours: `changed to "us"`, theirs: `changed to "them"` },
  {
    file: "old-name.txt",
    was: `"was", and nine lines`,
    ours: `"us", and nine`,
    theirs: `moved to "new-name.txt", and "them" for "was"`,
  },
  { file: "half.txt", was: `"was"`, ours: "taken away", theirs: `changed to "them"` },
];
const theirSide = async (repo: Repo): Promise<void> => {
  await repo.git("switch", "--quiet", "--create", "theirs");
  await repo.git("mv", "old-name.txt", "new-name.txt");
  writes(repo, BOTH, "them\n");
  writes(repo, "new-name.txt", `them\n${NINE}`);
  writes(repo, "half.txt", "them\n");
  writes(repo, "calm.txt", "them\n");
  await commits(repo, "theirs");
};
const ourSide = async (repo: Repo): Promise<void> => {
  await repo.git("switch", "--quiet", "main");
  writes(repo, BOTH, "us\n");
  writes(repo, "old-name.txt", `us\n${NINE}`);
  takesAway(repo, "half.txt");
  await commits(repo, "ours");
};
Given(
  /^a (?<system>\w+) repo where merging "theirs" has stopped, with these in conflict and "calm\.txt" merged with no trouble:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const rows = table.hashes().map((row) => ({
      file: cellOf(row, "file"),
      was: cellOf(row, "before the two parted"),
      ours: cellOf(row, "ours"),
      theirs: cellOf(row, "theirs"),
    }));
    expect(rows).toStrictEqual(IN_CONFLICT);
    const repo = await begins(told, system);
    for (const file of [BOTH, "half.txt", "calm.txt"]) writes(repo, file, "was\n");
    writes(repo, "old-name.txt", `was\n${NINE}`);
    await commits(repo, "the beginning");
    await theirSide(repo);
    await ourSide(repo);
    await stopsAt(repo, "merge", "theirs");
    expect(textIn(repo, "calm.txt")).toBe("them\n");
  },
);
Given("a second repo where no merge is stopped", async (told: Told) => {
  const repo = await newRepo(told.scene.place, "second");
  await commits(repo, "the beginning");
  remembers(told, "second", repo);
});
type Found = readonly InConflict[] | null;
const once = kept<Found>("what was in conflict");
const twice = kept<Found>("what was still in conflict");
const second = kept<Found>("what the second repo said");
When(
  /^I ask the first what's in conflict, then write "settled" in "both\.txt", say that it's settled, and ask again$/u,
  async (told: Told) => {
    const [{ conflicts }, repo] = [asksOf(told), repoOf(told)];
    await once.from(told, valueOf(conflicts.inConflict(repo.folder)));
    writes(repo, BOTH, "settled\n");
    await valueOf(conflicts.settled(repo.folder, pathOf(BOTH)));
    await twice.from(told, valueOf(conflicts.inConflict(repo.folder)));
  },
);
When("I ask the second what's in conflict", async (told: Told) => {
  await second.from(
    told,
    valueOf(asksOf(told).conflicts.inConflict(repoCalled(told, "second").folder)),
  );
});

const NOT_BY_LINE = "not to be merged by line, as one side hasn't it";
/** A side as the table says it: its name, its first line, and `…` where there's more. */
const sideSaid = ({ path, text }: NonNullable<InConflict["versions"]>["base"]): StepWord => {
  const [line = "", ...more] = text.split("\n");
  return `${path}, "${line}"${more.join("\n") === NINE ? "…" : ""}`;
};
const rowOf = ({ file, versions }: InConflict) =>
  versions === null
    ? { file, "as it was": NOT_BY_LINE, ours: "", theirs: "" }
    : {
        file,
        "as it was": sideSaid(versions.base),
        ours: sideSaid(versions.ours),
        theirs: sideSaid(versions.theirs),
      };
const byFile = <T extends { readonly file: StepWord }>(rows: readonly T[]): readonly T[] =>
  rows.toSorted((a, b) => (a.file < b.file ? -1 : 1));
Then("the first time I'm given these three, and no other:", (told: Told, table: Table) => {
  const rows = (once.get(told) ?? []).map((each) => rowOf(each));
  const expected = table.hashes().map((row) => ({ ...row, file: cellOf(row, "file") }));
  expect(byFile(rows)).toStrictEqual(byFile(expected));
});
Then(
  /^the second time I'm given "new-name\.txt" and "half\.txt" alone, and "both\.txt" is as I wrote it$/u,
  (told: Told) => {
    const files = (twice.get(told) ?? []).map(({ file }) => file);
    expect(files.toSorted()).toStrictEqual(["half.txt", "new-name.txt"]);
    expect(textIn(repoOf(told), BOTH)).toBe("settled\n");
  },
);
Then(
  "the second repo says that no merge is stopped, and not that none is in conflict",
  (told: Told) => {
    expect(second.get(told)).toBeNull();
  },
);
