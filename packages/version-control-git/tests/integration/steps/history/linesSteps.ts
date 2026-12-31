import type { Commit } from "dalbo-facts";
import type { Said, Step } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { holdsTable } from "#tests/helpers/real/asked/keeps.ts";
import { makesAll, type Planned, plannedBy } from "#tests/helpers/real/made/graph.ts";
import { stopsAt } from "#tests/helpers/real/made/stopped.ts";
import { anotherFolder, personSets } from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  commitOf,
  isOf,
  kept,
  nameOf,
  remembers,
  repoCalled,
  repoOf,
  type Told,
} from "#tests/helpers/real/scene.ts";
import {
  branchOf,
  cellOf,
  quotedIn,
  type StepWord,
  type Table,
  type Under,
} from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Lines of commits: a branch's own, where two parted, what one has been at, and what was said (slice-066). */

/** A row that says what a commit did, as "from A, added "s1.txt"". */
const WHY = ["merge: side", "", "It's what the step before leans on.", "And so it's merged."].join(
  "\n",
);
const didBy = (rows: ReturnType<Table["hashes"]>): readonly Planned[] =>
  rows.map((row, at) => {
    const [did, name, on] = [cellOf(row, "what it did"), cellOf(row, "commit"), cellOf(row, "on")];
    const before = rows.slice(0, at).findLast((each) => cellOf(each, "on") === on);
    const [from] = did.startsWith("from ") ? did.slice("from ".length).split(", ") : [];
    const isMerge = did.startsWith("merged");
    return {
      name,
      on,
      from: from ?? (before === undefined ? null : cellOf(before, "commit")),
      merged: isMerge ? "S2" : null,
      says: isMerge ? WHY : `the commit ${name}`,
      file: quotedIn(did),
    };
  });
Given(
  /^a (?<system>\w+) repo on "main" with these commits:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const planned = didBy(table.hashes());
    const repo = await begins(told, system);
    await makesAll(repo, planned, told.scene.commits);
    saying.set(told, new Map(planned.map(({ name, says }) => [name, `${says}\n`])));
  },
);
/** What each commit says, by its name. */
const saying = kept<ReadonlyMap<StepWord, StepWord>>("what each commit says");
const steps = kept<Readonly<Record<"since" | "all", readonly Step[]>>>("the branch's own line");
When("I ask for its own line since A, and then from its first commit", async (told: Told) => {
  const [{ history }, { folder }] = [asksOf(told), repoOf(told)];
  const since = await valueOf(history.steps(folder, commitOf(told, "A")));
  const all = await valueOf(history.steps(folder, null));
  steps.set(told, { since, all });
});
const namesOr = (names: readonly StepWord[]): StepWord =>
  names.length === 0 ? "none" : names.join(", ");
/** Steps as the scenario's table has them, once each is seen to say all that its commit does. */
const holdsSteps = (told: Told, said: readonly Step[], table: Table): void => {
  const rows = said.map(({ commit, parents, files }) => ({
    step: nameOf(told, commit),
    "its parents": namesOr(parents.map((parent) => nameOf(told, parent))),
    "its files": namesOr(files),
  }));
  expect(rows).toStrictEqual(table.hashes());
  expect(said.map(({ message }) => String(message))).toStrictEqual(
    rows.map(({ step }) => saying.get(told).get(step)),
  );
};
Then(
  "since A I'm given these steps, in this order, each with all that its commit says:",
  (told: Told, table: Table) => {
    holdsSteps(told, steps.get(told).since, table);
  },
);
Then("from its first commit I'm given those two, and then:", (told: Told, table: Table) => {
  const { since, all } = steps.get(told);
  expect(all.slice(0, since.length)).toStrictEqual(since);
  holdsSteps(told, all.slice(since.length), table);
});

const planned = kept<readonly Planned[]>("commits to make");
const HAS_WORDS_BELOW = "the words below";
const makesPlanned = async (told: Told, rows: readonly Planned[]): Promise<void> => {
  await makesAll(repoOf(told), rows, told.scene.commits);
  saying.set(told, new Map(rows.map(({ name, says }) => [name, `${says}\n`])));
};
/** Two that part and are merged again are in one file where the scenario says there's a conflict: "merging" is there only then. */
Given(
  /^a (?<system>\w+) repo with these commits:$/u,
  async (told: Told, system: StepWord, table: Table) => {
    await begins(told, system);
    const hasApart = table.hashes().some((row) => cellOf(row, "on") === "apart");
    const rows = table.hashes().map(plannedBy((name) => (hasApart ? "both.txt" : `${name}.txt`)));
    planned.set(told, rows);
    // What one of them says may come in the step after.
    if (rows.every(({ says }) => says !== HAS_WORDS_BELOW)) await makesPlanned(told, rows);
  },
);
Given("what B says is:", async (told: Told, words: Under) => {
  const rows = planned
    .get(told)
    .map((row) => (row.says === HAS_WORDS_BELOW ? { ...row, says: String(words) } : row));
  await makesPlanned(told, rows);
});

const leftSaid = (told: Told, at: Commit | null): StepWord =>
  at === null ? "none" : nameOf(told, at);
Given(/^a folder "at-rest" on "slice"$/u, async (told: Told) => {
  const repo = repoOf(told);
  await repo.git("switch", "--quiet", "main");
  const folder = await anotherFolder(repo, "at-rest", "slice");
  await folder.git("switch", "--quiet", "slice");
  remembers(told, "at-rest", folder);
});
Given(
  /^a folder "merging" on a second branch at C, where merging "main" has stopped by a conflict$/u,
  async (told: Told) => {
    const folder = await anotherFolder(repoOf(told), "merging", commitOf(told, "C"));
    await stopsAt(folder, "merge", "main");
    remembers(told, "merging", folder);
  },
);
When(
  /^I ask each folder where it parted from "main", by the branch's name and then by the commit B, and each where it left X$/u,
  async (told: Told) => {
    const { history } = asksOf(told);
    const names = ["at-rest", "merging"];
    const rows = await Promise.all(
      names.map(async (folder) => {
        const cwd = repoCalled(told, folder).folder;
        const byName = await valueOf(history.partedFrom(cwd, branchOf("main")));
        const [fromB, fromX] = await Promise.all(
          ["B", "X"].map((name) => valueOf(history.leftAt(cwd, commitOf(told, name)))),
        );
        const [b, x] = [fromB, fromX].map((at) => leftSaid(told, at ?? null));
        return {
          folder,
          'from "main" by its name': nameOf(told, byName),
          "from B": b,
          "from X": x,
        };
      }),
    );
    holdsTable.set(told, (table) => {
      expect(rows).toStrictEqual(table.hashes());
    });
  },
);

const been = kept<readonly StepWord[]>("where the branch has been");
When(/^I ask whether "main" has been at each of the five$/u, async (told: Told) => {
  const [{ history }, { folder }] = [asksOf(told), repoOf(told)];
  const all = told.scene.commits.all();
  const are = await Promise.all(
    all.map(([, commit]) => valueOf(history.beenAt(folder, branchOf("main"), commit))),
  );
  been.set(
    told,
    all.map(([name]) => name).filter((_name, at) => are[at] === true),
  );
});
Then("it has been at A, B and M", (told: Told) => {
  expect(been.get(told)).toStrictEqual(["A", "B", "M"]);
});
Then(
  "it hasn't been at S, which the merge brought, nor at N, which it hasn't at all",
  (told: Told) => {
    expect(told.scene.commits.all().map(([name]) => name)).toStrictEqual(["A", "S", "B", "M", "N"]);
    expect(been.get(told)).not.toContain("S");
    expect(been.get(told)).not.toContain("N");
  },
);

Given(
  /^a person's (?<system>\w+) settings show each commit by one short line, with who signed it$/u,
  async (told: Told, system: StepWord) => {
    isOf(told, system);
    await personSets(told.scene.place, {
      "format.pretty": "oneline",
      "log.abbrevCommit": "true",
      "log.showSignature": "true",
    });
  },
);
const said = kept<readonly Said[]>("what was said");
When("I ask what M has that A hasn't", async (told: Told) => {
  const [{ history }, { folder }] = [asksOf(told), repoOf(told)];
  await said.from(told, valueOf(history.said(folder, commitOf(told, "A"), commitOf(told, "M"))));
});
Then("I'm given M, B and S, in that order, and not A", (told: Told) => {
  expect(said.get(told).map(({ commit }) => nameOf(told, commit))).toStrictEqual(["M", "B", "S"]);
});
Then("each has all that it says, B's as it's written above", (told: Told) => {
  const messages = said.get(told).map(({ message }) => String(message));
  expect(messages).toStrictEqual(["M", "B", "S"].map((name) => saying.get(told).get(name)));
  expect(messages[1]).toContain("🐿️\n\n# a line that begins as a comment does\n");
});
