import { shownWords } from "dalbo-brands";
import { Then } from "quickpickle";
import { expect } from "vitest";
import { branchNameSchema } from "dalbo-facts";
import type { Scenario } from "#tests/helpers/featureWorld.ts";
import type { FeatureWord } from "#tests/helpers/featureWords.ts";
import { codeOf } from "#tests/helpers/commandsRun.ts";
import { left, type Left, standing } from "#tests/helpers/git/starts/compared.ts";
import { filesAt } from "#tests/helpers/git/starts/repoState.ts";
import { OWN } from "#tests/helpers/git/starts/situations.ts";
import { saidBy } from "#tests/helpers/jsonStoreHeld.ts";
import { expectShown } from "#tests/helpers/sets/shown.ts";
import { folders, lastTried, type Tried, triedIn } from "./startWorld.ts";

/** What a start's scenarios look at after it (slice-044; slice-start-in.feature). */

/** The branch a start says it made, by `slice start`'s own words. */
const branchIn = (world: Scenario) => {
  const said = triedIn(world).map(
    ({ run }) => / starts on (?<branch>[^\s,]+),/u.exec(run.stdout)?.groups?.["branch"],
  );
  const [branch] = said.filter((each) => each !== undefined);
  return branch === undefined ? OWN : branchNameSchema.parse(branch);
};

/** One thing two starts left, the same in both; every run that failed is said first, since nothing it left can agree. */
const expectSame = async (world: Scenario, what: keyof Left) => {
  for (const { run } of triedIn(world)) expect(run.code, saidBy(run)).toBe(0);
  const branch = branchIn(world);
  const [one, other] = await Promise.all(triedIn(world).map(({ repo }) => left(repo, branch)));
  expect(other?.[what], `${what}, the second's`).toStrictEqual(one?.[what]);
};

Then("both took the same git steps, in the same order", (world: Scenario) =>
  expectSame(world, "git steps"),
);
Then("both kept the same rows", (world: Scenario) => expectSame(world, "rows"));
Then("both have the same plan", (world: Scenario) => expectSame(world, "plan"));
Then(
  "both have the same branch, from the same commit, with the same files in its one commit",
  (world: Scenario) => expectSame(world, "branch"),
);
Then("the main checkout of the one started by --in is as it was", (world: Scenario) => {
  const { repo, before } = lastTried(world);
  expect(repo.state().folders[0]).toStrictEqual(before.git.folders[0]);
  expect(filesAt(repo.main)).toStrictEqual(before.files.main);
});
Then(
  /^the two are found to differ in their (.+)$/u,
  async (world: Scenario, named: FeatureWord) => {
    const [one, other] = await Promise.all(triedIn(world).map(({ repo }) => left(repo, OWN)));
    if (one === undefined || other === undefined) throw new Error("there aren't two to compare");
    const differ = Object.entries(one).filter(
      ([what, value]) =>
        JSON.stringify(value) !==
        JSON.stringify(Object.entries(other).find(([each]) => each === what)?.[1]),
    );
    for (const what of named.split(", and in their "))
      expect(differ.map(([each]) => each)).toContain(what);
  },
);
Then("both exit 0", (world: Scenario) => {
  for (const { run } of triedIn(world)) expect(run.code, saidBy(run)).toBe(0);
});

/** A start's last words, for whoever builds it: where, from what, and that `git merge` comes first. */
Then(
  /^each ends by saying the folder, the branch and the commit it's from, then "(.+)"$/u,
  (world: Scenario, last: FeatureWord) => {
    for (const { repo, run } of triedIn(world)) {
      expect(run.code, saidBy(run)).toBe(0);
      const { branches, commits } = repo.state();
      const branch = branchIn(world);
      const head = branches[branch];
      const from = head === undefined ? null : (commits[head]?.parent ?? null);
      const printed = run.stdout.trimEnd().split("\n");
      expect(printed.at(-1), run.stdout).toContain(last);
      const words = printed.slice(-4).join("\n");
      expect(words).toContain(repo.folder);
      expect(words).toContain(branch);
      expect(words).toContain((from ?? "no commit").slice(0, 8));
    }
  },
);

// Refused.

const unchanged = async (world: Scenario) => {
  for (const { repo, before, run } of triedIn(world)) {
    const now = await standing(repo, folders.get(world));
    expect(now, saidBy(run)).toStrictEqual(before);
  }
};
Then(/^both are refused ([A-Z_]+), exiting 2$/u, (world: Scenario, code: FeatureWord) => {
  for (const { run } of triedIn(world))
    expect({ code: codeOf(run.stdout), exit: run.code }, saidBy(run)).toStrictEqual({
      code,
      exit: 2,
    });
});
Then("neither changed anything", async (world: Scenario) => {
  // By hand, the folder is made before `slice start` is asked, and it's a person's: only `--in` answers for it.
  const [hand, own] = triedIn(world);
  if (hand === undefined || own === undefined) throw new Error("there aren't two");
  const byHand = await standing(hand.repo);
  expect(byHand.rows).toStrictEqual(hand.before.rows);
  const byOwn = await standing(own.repo);
  expect(byOwn, saidBy(own.run)).toStrictEqual(own.before);
});
Then("nothing changed", unchanged);
Then(
  /^it's refused ([A-Z_]+)(?:, (naming the folder|naming the first folder|saying the branch has an earlier version of the plan))?$/u,
  (world: Scenario, code: FeatureWord, more: FeatureWord | null) => {
    const { repo, run } = lastTried(world);
    expect({ code: codeOf(run.stdout), exit: run.code }, saidBy(run)).toStrictEqual({
      code,
      exit: 2,
    });
    if (typeof more !== "string") return;
    const named = more === "naming the folder" ? (folders.get(world) ?? repo.folder) : repo.folder;
    expect(run.stdout).toContain(more.startsWith("naming") ? named : "earlier");
  },
);
Then("it doesn't say to give another --short", (world: Scenario) => {
  expect(lastTried(world).run.stdout).not.toContain("--short");
});
Then("git worktree unlock is said, and git worktree remove after it", (world: Scenario) => {
  const { stdout } = lastTried(world).run;
  expect(stdout).toContain("git worktree unlock");
  expect(stdout.indexOf("git worktree remove"), stdout).toBeGreaterThan(
    stdout.indexOf("git worktree unlock"),
  );
});

// What ran, and what's there.

const installs = ({ repo }: Pick<Tried, "repo">) =>
  repo.state().ran.filter(({ program }) => program === "pnpm");
Then("the install was run once, in the new folder, with CI set to true", (world: Scenario) => {
  const tried = lastTried(world);
  expect(installs(tried), saidBy(tried.run)).toMatchObject([{ at: tried.repo.folder, ci: "true" }]);
});
Then("no install was run", (world: Scenario) => {
  expect(installs(lastTried(world))).toStrictEqual([]);
});
Then("what it says names sliceStart.install", (world: Scenario) => {
  expect(saidBy(lastTried(world).run)).toContain("sliceStart.install");
});
Then("the new folder has no mark left on it", (world: Scenario) => {
  const { repo, run } = lastTried(world);
  expect(
    repo.state().folders.find(({ at }) => at === repo.folder),
    saidBy(run),
  ).toMatchObject({ mark: null });
});
Then("no git step was run", (world: Scenario) => {
  expect(lastTried(world).repo.state().ran).toStrictEqual([]);
});
Then("the branch is from the commit main was at before", (world: Scenario) => {
  const { commits, branches, folders: all } = lastTried(world).repo.state();
  const own = branches[OWN];
  const made = own === undefined ? undefined : commits[own];
  const main = all[0] === undefined ? undefined : commits[all[0].head];
  expect(made?.subject).toBe("plan: approved");
  expect(made?.parent).toBe(main?.parent);
});
Then("the new folder and its branch are still there, and are said", (world: Scenario) => {
  const { repo, run } = lastTried(world);
  expect(repo.state().folders.find(({ at }) => at === repo.folder)).toMatchObject({ branch: OWN });
  expect(run.stdout).toContain(repo.folder);
  expect(run.stdout).toContain(OWN);
});
Then("one start of the slice is kept", async (world: Scenario) => {
  const { rows } = await standing(lastTried(world).repo);
  expect(rows.filter((row) => row.startsWith("sliceStartedOnBranch"))).toHaveLength(1);
});
Then("cl-vk7's slice was added before the install ended", async (world: Scenario) => {
  // The install was held till it was: a write kept waiting would have timed out, and failed the scenario there.
  const { rows } = await standing(lastTried(world).repo);
  expect(rows.filter((row) => row.startsWith("sliceAdded") && row.includes("cl-vk7"))).toHaveLength(
    1,
  );
});
Then("it prints what slice start prints now", (world: Scenario) =>
  expectShown(shownWords(lastTried(world).run.stdout), shownWords("{{started-slice-001}}")),
);
Then("what it prints has the start's git commands", (world: Scenario) => {
  expect(lastTried(world).run.stdout).toContain(`git switch -c ${OWN}`);
});
