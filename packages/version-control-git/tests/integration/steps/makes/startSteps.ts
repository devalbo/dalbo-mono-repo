import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { PLAN_TEXT, SLICE, type Started, starts } from "#tests/helpers/real/made/started.ts";
import { asItIs } from "#tests/helpers/real/made/was.ts";
import { refusesCommits } from "#tests/helpers/real/made/wrong.ts";
import { commits, headOf, newRepo, type Repo, textIn, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, isOf, kept, remembers, repoCalled, type Told } from "#tests/helpers/real/scene.ts";
import { branchOf, type StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** A slice's branch and folder made whole, or how far that got (slice-066). */

const makesRepo = async (told: Told, name: StepWord): Promise<Repo> => {
  const repo = await newRepo(told.scene.place, name);
  writes(repo, "README.md", "a repo\n");
  await commits(repo, "the beginning");
  return remembers(told, name, repo);
};
Given(
  /^a (?<system>\w+) repo "willing" with one commit on "main"$/u,
  async (told: Told, system: StepWord) => {
    isOf(told, system);
    await makesRepo(told, "willing");
  },
);
Given(
  /^a (?<system>\w+) repo "strict", the same, which refuses every new commit with the words "(?<words>[^"]+)"$/u,
  async (told: Told, system: StepWord, words: StepWord) => {
    isOf(told, system);
    const repo = await makesRepo(told, "strict");
    await refusesCommits(repo, words);
  },
);

const MAIN = branchOf("main");
const started = kept<ReadonlyMap<StepWord, Started>>("a start");
When(
  /^I start "slice-001" from "main" in each, in a new folder beside it, with the plan "(?<path>[^"]+)"$/u,
  async (told: Told, path: StepWord) => {
    const willing = await starts(told, "willing", path);
    const strict = await starts(told, "strict", path);
    started.set(told, new Map(Object.entries({ willing, strict })));
  },
);
const startOf = (told: Told, name: StepWord): Started => {
  const start = started.get(told).get(name);
  if (start === undefined) throw new Error(`${name} wasn't started`);
  return start;
};

/** The one whose words are being read: the steps that say "its" are of the last named. */
const its = kept<StepWord>("which repo it is");
Then(
  /^"(?<name>willing)" says that all of it was done, and from which commit$/u,
  async (told: Told, name: StepWord) => {
    its.set(told, name);
    const from = await headOf(repoCalled(told, name));
    expect(startOf(told, name).done).toStrictEqual({ is: "ran", already: [], from });
  },
);
Then(
  /^"(?<name>strict)" says that it stopped as it was to commit the plan, with the words "(?<words>[^"]+)"$/u,
  (told: Told, name: StepWord, words: StepWord) => {
    its.set(told, name);
    expect(startOf(told, name).done).toStrictEqual({
      is: "stopped",
      at: "commit-plan",
      said: words,
    });
  },
);
/** Its new folder, as the repo lists it: on the slice's branch, and not the main one. */
const isListed = async (told: Told): Promise<Repo> => {
  const name = its.get(told);
  const { made } = startOf(told, name);
  const folders = await valueOf(asksOf(told).looks.worktrees(repoCalled(told, name).folder));
  const { folder } = made;
  const listed = folders.find((each) => each.folder === folder);
  const head = await headOf(made);
  expect(listed).toMatchObject({ branch: SLICE, head, main: false });
  return made;
};
Then(
  /^its new folder is one of its folders, on the branch "slice-001", with nothing changed there$/u,
  async (told: Told) => {
    const made = await isListed(told);
    await expect(made.git("status", "--porcelain")).resolves.toBe("");
  },
);
Then(
  /^its new folder is one of its folders, on the branch "slice-001", with "(?<plan>[^"]+)" there and not committed$/u,
  async (told: Told, plan: StepWord) => {
    const made = await isListed(told);
    expect(textIn(made, plan)).toBe(PLAN_TEXT);
    await expect(made.git("status", "--porcelain")).resolves.toBe(`A  ${plan}`);
  },
);
/** All that's said of the slice's branch, by each question of it there is. */
const branchSaid = async (told: Told) => {
  const [{ looks, branches }, { folder }] = [asksOf(told), repoCalled(told, its.get(told))];
  const { path } = startOf(told, its.get(told)).plan;
  const has = await valueOf(looks.branchHas(folder, SLICE, MAIN));
  const start = await valueOf(branches.sliceStart(folder, SLICE, MAIN));
  const at = await valueOf(
    branches.branchesAt(folder, [{ branch: SLICE, onto: MAIN, plan: path }]),
  );
  return { has, start, at };
};
Then(
  /^that branch has one commit of its own, which adds "docs\/slice-001\.md" and does nothing else$/u,
  async (told: Told) => {
    const { made, plan } = startOf(told, its.get(told));
    const from = await headOf(repoCalled(told, its.get(told)));
    const commit = await headOf(made);
    const said = await branchSaid(told);
    expect(said).toStrictEqual({
      has: { is: "one-commit", from, files: [plan] },
      start: { kind: "began", commit, parent: from, added: [plan] },
      at: ["own-work"],
    });
  },
);
Then("that branch has no commit of its own", async (told: Told) => {
  const from = await headOf(repoCalled(told, its.get(told)));
  const said = await branchSaid(told);
  expect(said).toStrictEqual({
    has: { is: "nothing", from },
    start: { kind: "empty" },
    at: ["nothing-yet"],
  });
});
Then(/^in both, "main" and the folder it's in are as they were$/u, async (told: Told) => {
  for (const [name, { was }] of started.get(told)) {
    const now = await asItIs(repoCalled(told, name));
    expect(now.files).toStrictEqual(was.files);
    expect(now.forward).toStrictEqual(was.forward);
    const others = now.branches.map((each) => each.replace(/\nrefs\/heads\/slice-001 .+$/mu, ""));
    expect(others).toStrictEqual(was.branches);
  }
});
