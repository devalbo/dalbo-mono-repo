import { fileTextSchema } from "dalbo-facts";
import type { InConflict, MergedByLine } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { cameOfAll } from "#tests/helpers/real/asked/attempts.ts";
import { answered, asksAll, came, holdsTable, was } from "#tests/helpers/real/asked/keeps.ts";
import { ofConflicts } from "#tests/helpers/real/asked/questions.ts";
import { BOTH, mergeStopped, stopsAt } from "#tests/helpers/real/made/stopped.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { spoilsList } from "#tests/helpers/real/made/wrong.ts";
import {
  commits,
  newRepo,
  type Repo,
  takesAway,
  textIn,
  writes,
} from "#tests/helpers/real/repo.ts";
import { asksOf, begins, kept, remembers, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { cellOf, columnOf, pathOf, type StepWord, type Table } from "#tests/helpers/real/words.ts";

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
  remembers(told, repo, "second");
});
type Found = readonly InConflict[] | null;
const once = kept<Found>("what was in conflict");
const twice = kept<Found>("what was still in conflict");
const second = kept<Found>("what the second repo said");
When(
  /^I ask the first what's in conflict, then write "settled" in "both\.txt", say that it's settled, and ask again$/u,
  async (told: Told) => {
    const [{ conflicts }, repo] = [asksOf(told), repoOf(told)];
    once.set(told, await conflicts.inConflict(repo.folder));
    writes(repo, BOTH, "settled\n");
    await conflicts.settled(repo.folder, pathOf(BOTH));
    twice.set(told, await conflicts.inConflict(repo.folder));
  },
);
When("I ask the second what's in conflict", async (told: Told) => {
  second.set(told, await asksOf(told).conflicts.inConflict(repoOf(told, "second").folder));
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

const LINES = ["one", "two", "three", "four", "five"];
Given(
  /^a (?<system>\w+) repo, and a text of the five lines "one" to "five"$/u,
  async (told: Told, system: StepWord) => {
    await begins(told, system);
  },
);
/** The five lines with one changed, as `one, to "ONE"` says. */
const changedBy = (said: StepWord): StepWord => {
  const { from, to } = /^(?<from>\w+), to "(?<to>\w+)"$/u.exec(said)?.groups ?? {};
  if (from === undefined || to === undefined || !LINES.includes(from))
    throw new Error(`no step knows what this is: ${said}`);
  return LINES.map((line) => `${line === from ? to : line}\n`).join("");
};
const MARKS = /^(?:<{7}|={7}|>{7})/u;
/** A merged text, as the table says it: its lines, or those between marks and those that aren't. */
const textSaid = ({ is, text }: MergedByLine): StepWord => {
  const lines = text.split("\n").filter((line) => line !== "");
  if (is === "settled") return lines.join(", ");
  const [opens, parts, closes] = ["<<<<<<<", "=======", ">>>>>>>"].map((mark) =>
    lines.findIndex((line) => line.startsWith(mark)),
  );
  const [ours, theirs] = [
    lines.slice(Number(opens) + 1, parts),
    lines.slice(Number(parts) + 1, closes),
  ];
  const others = [...lines.slice(0, opens), ...lines.slice(Number(closes) + 1)];
  if (others.some((line) => MARKS.test(line))) return "more than one conflict";
  return `ours ${ours.join(", ")}; theirs ${theirs.join(", ")}; once ${others.join(", ")}`;
};
/** The table's own words for the two that are left in conflict: "OURS" and "THEIRS" are each between marks, with a neighbour that's in neither side's own lines. */
const LEFT: ReadonlyMap<StepWord, StepWord> = new Map([
  [
    `"OURS" and "THEIRS" each between marks, and the other four lines once`,
    "ours OURS; theirs THEIRS; once one, three, four, five",
  ],
  [
    `"OURS" and "THEIRS" each between marks, and "one", "four", "five" once`,
    "ours OURS, three; theirs two, THEIRS; once one, four, five",
  ],
]);
When(
  "I merge it by line four times, where ours and theirs have each changed one line of it:",
  async (told: Told, table: Table) => {
    const [{ conflicts }, { folder }] = [asksOf(told), repoOf(told)];
    const base = fileTextSchema.parse(LINES.map((line) => `${line}\n`).join(""));
    const merged = await Promise.all(
      table.hashes().map((row) =>
        conflicts.mergedByLine(folder, {
          base,
          ours: fileTextSchema.parse(changedBy(cellOf(row, "ours has changed"))),
          theirs: fileTextSchema.parse(changedBy(cellOf(row, "theirs has changed"))),
        }),
      ),
    );
    holdsTable.set(told, (expected) => {
      const are = merged.map(({ is }) => is.replaceAll("-", " "));
      expect(are).toStrictEqual(columnOf(expected, "it is"));
      const texts = columnOf(expected, "its text").map((text) => LEFT.get(text) ?? text);
      expect(merged.map((each) => textSaid(each))).toStrictEqual(texts);
    });
  },
);

Given(
  /^a (?<system>\w+) repo with a merge stopped, and "both\.txt" in conflict$/u,
  async (told: Told, system: StepWord) => {
    await mergeStopped(await begins(told, system));
  },
);
Given(
  /^I've asked it what's in conflict, and merged the three texts of "both\.txt" by line$/u,
  async (told: Told) => {
    asksAll.set(told, ofConflicts(asksOf(told), repoOf(told)));
    answered.set(told, await asksAll.get(told)());
  },
);
When(
  /^I ask it what's in conflict, and merge the three texts of "both\.txt" by line$/u,
  async (told: Told) => {
    was.set(told, await asItIs(repoOf(told)));
    answered.set(told, await ofConflicts(asksOf(told), repoOf(told))());
  },
);
Then(/^"both\.txt" is in conflict still$/u, async (told: Told) => {
  const found = await asksOf(told).conflicts.inConflict(repoOf(told).folder);
  expect(found?.map(({ file }) => file)).toStrictEqual([BOTH]);
  await expect(repoOf(told).git("diff", "--name-only", "--diff-filter=U")).resolves.toBe(BOTH);
});

Given(
  /^a (?<system>\w+) repo with a merge stopped, whose own list of what it keeps has been overwritten with "(?<text>[^"]+)"$/u,
  async (told: Told, system: StepWord, text: StepWord) => {
    const repo = await begins(told, system);
    await mergeStopped(repo);
    await spoilsList(repo, text);
  },
);
When("I ask each of the two what's in conflict", async (told: Told) => {
  const { conflicts } = asksOf(told);
  const folders = ["repo", "plain"].map((name) => repoOf(told, name).folder);
  came.set(told, await cameOfAll(folders.map((folder) => conflicts.inConflict(folder))));
});
When(
  "I ask the first to merge by line a text that has a zero byte in it, which no system takes for lines",
  async (told: Told) => {
    const [base, ours, theirs] = ["was\n", "us\0\n", "them\n"].map((text) =>
      fileTextSchema.parse(text),
    );
    const texts = { base, ours, theirs } as Parameters<
      ReturnType<typeof asksOf>["conflicts"]["mergedByLine"]
    >[1];
    const merged = asksOf(told).conflicts.mergedByLine(repoOf(told).folder, texts);
    came.set(told, [...came.get(told), ...(await cameOfAll([merged]))]);
  },
);
Then(/^"plain" isn't said to have no merge stopped$/u, (told: Told) => {
  expect(came.get(told)[1]?.is).toBe("failed");
});
