import { type AddedFile, type StepsDone } from "dalbo-version-control";
import { shownWords } from "dalbo-brands";
import { fileTextSchema, planPathSchema, sliceIdSchema } from "dalbo-facts";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { asItIs, type Was } from "#tests/helpers/real/made/was.ts";
import { refusesCommits } from "#tests/helpers/real/made/wrong.ts";
import {
  commits,
  folderCalled,
  headOf,
  newRepo,
  type Repo,
  repoIn,
  textIn,
  writes,
} from "#tests/helpers/real/repo.ts";
import { runsSteps } from "#tests/helpers/real/runsSteps.ts";
import { asksOf, isOf, kept, remembers, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { branchOf, type StepWord } from "#tests/helpers/real/words.ts";

/** A slice's branch and folder made whole, or how far that got (slice-066). */

const makesRepo = async (told: Told, name: StepWord): Promise<Repo> => {
  const repo = await newRepo(told.scene.place, name);
  writes(repo, "README.md", "a repo\n");
  await commits(repo, "the beginning");
  return remembers(told, repo, name);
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

const TEXT = fileTextSchema.parse("# slice-001: a plan\n\nWhat it's for.\n");
const SLICE = branchOf("slice-001");
const MAIN = branchOf("main");
interface Started {
  readonly was: Was;
  readonly done: StepsDone;
  readonly made: Repo;
  readonly plan: AddedFile;
}
const started = kept<ReadonlyMap<StepWord, Started>>("a start");
const starts = async (told: Told, name: StepWord, path: StepWord): Promise<Started> => {
  const [{ branches, depths }, repo] = [asksOf(told), repoOf(told, name)];
  const [onto, blob, was] = [
    await headOf(repo),
    await depths.hashOf(repo.folder, TEXT),
    await asItIs(repo),
  ];
  const folder = folderCalled(told.scene.place, `${name}-slice-001`);
  const plan = { path: planPathSchema.parse(path), blob };
  const done = await branches.startSlice(
    repo.folder,
    {
      slice: sliceIdSchema.parse("slice-001"),
      branch: SLICE,
      onto,
      plan,
      made: false,
      into: { folder, install: null, mark: shownWords("being made") },
    },
    runsSteps(repo.place, TEXT, onto),
  );
  return { was, done, made: repoIn(repo.place, folder), plan };
};
When(
  /^I start "slice-001" from "main" in each, in a new folder beside it, with the plan "(?<path>[^"]+)"$/u,
  async (told: Told, path: StepWord) => {
    const [willing, strict] = [
      await starts(told, "willing", path),
      await starts(told, "strict", path),
    ];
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
    const from = await headOf(repoOf(told, name));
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
  const folders = await asksOf(told).looks.worktrees(repoOf(told, name).folder);
  const { folder } = made;
  const listed = folders.find((each) => each.folder === folder);
  expect(listed).toMatchObject({ branch: SLICE, head: await headOf(made), main: false });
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
    expect(textIn(made, plan)).toBe(TEXT);
    await expect(made.git("status", "--porcelain")).resolves.toBe(`A  ${plan}`);
  },
);
/** All that's said of the slice's branch, by each question of it there is. */
const branchSaid = async (told: Told) => {
  const [{ looks, branches }, { folder }] = [asksOf(told), repoOf(told, its.get(told))];
  const { path } = startOf(told, its.get(told)).plan;
  const has = await looks.branchHas(folder, SLICE, MAIN);
  const start = await branches.sliceStart(folder, SLICE, MAIN);
  const at = await branches.branchesAt(folder, [{ branch: SLICE, onto: MAIN, plan: path }]);
  return { has, start, at };
};
Then(
  /^that branch has one commit of its own, which adds "docs\/slice-001\.md" and does nothing else$/u,
  async (told: Told) => {
    const { made, plan } = startOf(told, its.get(told));
    const [from, commit] = [await headOf(repoOf(told, its.get(told))), await headOf(made)];
    const said = await branchSaid(told);
    expect(said).toStrictEqual({
      has: { is: "one-commit", from, files: [plan] },
      start: { kind: "began", commit, parent: from, added: [plan] },
      at: ["own-work"],
    });
  },
);
Then("that branch has no commit of its own", async (told: Told) => {
  const from = await headOf(repoOf(told, its.get(told)));
  const said = await branchSaid(told);
  expect(said).toStrictEqual({
    has: { is: "nothing", from },
    start: { kind: "empty" },
    at: ["nothing-yet"],
  });
});
Then(/^in both, "main" and the folder it's in are as they were$/u, async (told: Told) => {
  for (const [name, { was }] of started.get(told)) {
    const now = await asItIs(repoOf(told, name));
    expect(now.files).toStrictEqual(was.files);
    expect(now.forward).toStrictEqual(was.forward);
    const others = now.branches.map((each) => each.replace(/\nrefs\/heads\/slice-001 .+$/mu, ""));
    expect(others).toStrictEqual(was.branches);
  }
});
