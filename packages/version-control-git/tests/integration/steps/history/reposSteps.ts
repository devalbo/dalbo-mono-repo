import { commitSchema } from "dalbo-facts";
import type { RepoIdentity } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { cameOf, unknownIn } from "#tests/helpers/real/asked/attempts.ts";
import { came, holdsTable } from "#tests/helpers/real/asked/keeps.ts";
import {
  anotherFolder,
  cloneOf,
  commits,
  newRepo,
  type Repo,
  writes,
} from "#tests/helpers/real/repo.ts";
import {
  asksOf,
  begins,
  commitOf,
  commitsAs,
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
  columnOf,
  pathOf,
  quoted,
  type StepWord,
  type Table,
  yesOrNo,
} from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Which repo it is, whether it's whole, and what a clone knows of its branches (slice-066). */

/** The same files and the same words, whichever repo they're put in. */
const twoCommits = async (repo: Repo): Promise<Repo> => {
  for (const [at, file] of ["a.txt", "docs/b.txt"].entries()) {
    writes(repo, file, `the text of ${file}\n`);
    await commits(repo, `commit ${String(at + 1)}`);
  }
  return repo;
};

Given(/^a (?<system>\w+) repo "first" with two commits$/u, async (told: Told, system: StepWord) => {
  isOf(told, system);
  const repo = await newRepo(told.scene.place, "first");
  const first = await twoCommits(repo);
  remembers(told, "first", first);
});
Given(/^"clone", a whole clone of it, which has had a commit since$/u, async (told: Told) => {
  const clone = await cloneOf(repoCalled(told, "first"), "clone", "all");
  await commits(clone, "since then");
  remembers(told, "clone", clone);
});
Given(
  /^"second-folder", another folder of "first"'s, on a branch of its own$/u,
  async (told: Told) => {
    const second = await anotherFolder(repoCalled(told, "first"), "second-folder", "main");
    await commits(second, "its own");
    remembers(told, "second-folder", second);
  },
);
const A_DAY = 24 * 60;
Given(
  /^"lookalike", a repo made by itself, with the same files and words in its two commits, a day later$/u,
  async (told: Told) => {
    told.scene.place.passes(A_DAY);
    const repo = await newRepo(told.scene.place, "lookalike");
    const lookalike = await twoCommits(repo);
    remembers(told, "lookalike", lookalike);
  },
);
const identities = kept<ReadonlyMap<StepWord, RepoIdentity>>("which repo each is");
When("I ask each of the four which repo it is", async (told: Told) => {
  const { history } = asksOf(told);
  const repos = told.scene.repos.all();
  const which = await Promise.all(
    repos.map(async ([name, { folder }]): Promise<readonly [StepWord, RepoIdentity]> => {
      const its = await valueOf(history.whichRepo(folder));
      return [name, its];
    }),
  );
  identities.set(told, new Map(which));
});
Then(/^(?<names>"first".+) are the same repo$/u, (told: Told, names: StepWord) => {
  const [first, ...others] = quoted(names).map((name) => identities.get(told).get(name));
  expect(first).toBeDefined();
  for (const other of others) expect(other).toStrictEqual(first);
});
Then(/^"lookalike" is another$/u, (told: Told) => {
  const [first, lookalike] = ["first", "lookalike"].map((name) => identities.get(told).get(name));
  expect(lookalike?.own).not.toBe(first?.own);
});
Then(/^each says that its system is (?<system>\w+)$/u, (told: Told, system: StepWord) => {
  const said = [...identities.get(told).values()].map((each) => each.system.shown);
  expect(said).toStrictEqual([system, system, system, system]);
});

Given(/^a (?<system>\w+) repo with three commits$/u, async (told: Told, system: StepWord) => {
  const repo = await begins(told, system);
  for (const says of ["one", "two", "three"]) await commits(repo, says);
});
Given(
  "a whole clone of it, and a clone that was given its last commit alone",
  async (told: Told) => {
    const whole = await cloneOf(repoOf(told), "whole", "all");
    remembers(told, "whole", whole);
    const short = await cloneOf(repoOf(told), "short", "the last commit");
    remembers(told, "short", short);
  },
);
const whole = kept<ReadonlyMap<StepWord, ReturnType<typeof yesOrNo>>>("which are whole");
When("I ask each of the three whether it's whole", async (told: Told) => {
  const { history } = asksOf(told);
  const said = await Promise.all(
    told.scene.repos
      .all()
      .map(async ([name, { folder }]): Promise<readonly [StepWord, StepWord]> => {
        const is = await valueOf(history.isWhole(folder));
        return [name, yesOrNo(is)];
      }),
  );
  whole.set(told, new Map(said));
});
Then("the repo and the whole clone are", (told: Told) => {
  expect(whole.get(told).get("repo")).toBe("yes");
  expect(whole.get(told).get("whole")).toBe("yes");
});
Then("the clone with the last commit alone isn't", (told: Told) => {
  expect(whole.get(told).get("short")).toBe("no");
});

Given(
  /^a (?<system>\w+) repo with the file "a\.txt" and these commits on "main":$/u,
  async (told: Told, system: StepWord, table: Table) => {
    const repo = await begins(told, system);
    for (const name of columnOf(table, "commit")) {
      writes(repo, "a.txt", `as ${name} has it\n`);
      await commitsAs(told, repo, name);
    }
  },
);
Given(
  /^a clone of it, made then, after which "main" there had the commit "three"$/u,
  async (told: Told) => {
    const clone = await cloneOf(repoOf(told), "clone", "all");
    remembers(told, "clone", clone);
    writes(repoOf(told), "b.txt", "later\n");
    await commitsAs(told, repoOf(told), "three");
  },
);
Given(
  /^in the clone, a tag "later" at "one", where there's no branch "later"$/u,
  async (told: Told) => {
    await repoCalled(told, "clone").git("tag", "later", commitOf(told, "one"));
  },
);
Given(/^in the clone, a tag "main" at "one" too$/u, async (told: Told) => {
  await repoCalled(told, "clone").git("tag", "main", commitOf(told, "one"));
});
/** What a branch is said to be, by each question of the table. */
const saidOf = async (told: Told, name: StepWord): Promise<readonly StepWord[]> => {
  const [{ history }, { folder }] = [asksOf(told), repoCalled(told, "clone")];
  const branch = branchOf(name);
  const heads = await Promise.all([
    valueOf(history.headOf(folder, branch)),
    valueOf(history.sharedHeadOf(folder, branch)),
  ]);
  const one = commitOf(told, "one");
  const is = await Promise.all([
    valueOf(history.has(folder, branch, pathOf("a.txt"))),
    valueOf(history.has(folder, branch, pathOf("b.txt"))),
    valueOf(history.beenAt(folder, branch, one)),
  ]);
  return [
    ...heads.map((head) => (head === null ? "not there" : nameOf(told, head))),
    ...is.map((each) => yesOrNo(each)),
  ];
};
const ASKED = [
  "its last commit",
  "its last commit as it was last shared",
  `whether it has "a.txt"`,
  `whether it has "b.txt"`,
  `whether it has been at "one"`,
];
When(/^I ask the clone about the branches "main" and "later"$/u, async (told: Told) => {
  const [main, later] = await Promise.all([saidOf(told, "main"), saidOf(told, "later")]);
  holdsTable.set(told, (table) => {
    expect(columnOf(table, "question")).toStrictEqual(ASKED);
    expect(table.hashes().map((row) => cellOf(row, "main"))).toStrictEqual(main);
    expect(table.hashes().map((row) => cellOf(row, "later"))).toStrictEqual(later);
  });
});

Given(
  /^a (?<system>\w+) repo with two commits, and a clone that was given its last commit alone$/u,
  async (told: Told, system: StepWord) => {
    const repo = await begins(told, system);
    writes(repo, "a.txt", "first\n");
    writes(repo, "docs/b.txt", "first\n");
    await commitsAs(told, repo, "first");
    writes(repo, "a.txt", "second\n");
    await commits(repo, "second");
    const clone = await cloneOf(repo, "clone", "the last commit");
    remembers(told, "clone", clone);
  },
);
const asksBoth = async (told: Told, name: StepWord, at: StepWord): Promise<void> => {
  const [{ history }, { folder }] = [asksOf(told), repoCalled(told, name)];
  const commit = commitSchema.parse(at);
  const all = await Promise.all([
    cameOf(history.textsAt(folder, commit, [pathOf("a.txt")])),
    cameOf(history.filesAt(folder, commit, pathOf("docs"))),
  ]);
  came.set(told, [...earlier.get(told), ...all]);
  earlier.set(told, came.get(told));
};
const earlier = kept<ReturnType<typeof came.get>>("what was refused before");
When(
  /^I ask the clone for the text of "a\.txt", and for every file in "docs", at the first commit$/u,
  async (told: Told) => {
    earlier.set(told, []);
    await asksBoth(told, "clone", commitOf(told, "first"));
  },
);
const askedFor = kept<StepWord>("the commit asked for");
When(
  /^I ask the repo for the same two at "(?<at>[0-9a-f]{40})"$/u,
  async (told: Told, at: StepWord) => {
    askedFor.set(told, at);
    await asksBoth(told, "repo", at);
  },
);
Then(
  "each of the four is refused as a commit that isn't known, and names the commit asked for",
  (told: Told) => {
    const [first, other] = [commitOf(told, "first"), askedFor.get(told)];
    expect(unknownIn(came.get(told))).toStrictEqual([first, first, other, other]);
  },
);
Then("none says that the files weren't there", (told: Told) => {
  expect(came.get(told).map(({ is }) => is)).not.toContain("answered");
});
