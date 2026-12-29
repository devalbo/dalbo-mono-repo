import {
  checkpointPathSchema,
  checkpointSubjectSchema,
  type Checkpoints,
  type Committing,
} from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { expect } from "vitest";
import { filesOf, type Was } from "#tests/helpers/real/made/was.ts";
import { commits, headOf, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, begins, commitOf, kept, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { quoted, type StepWord } from "#tests/helpers/real/words.ts";

/** Some of what's changed committed, and nothing else (slice-066). */

Given(
  /^a (?<system>\w+) repo on "(?<branch>[^"]+)" that has committed (?<names>".+")$/u,
  async (told: Told, system: StepWord, branch: StepWord, names: StepWord) => {
    const repo = await begins(told, system, branch);
    for (const file of quoted(names)) writes(repo, file, `${file} as it was\n`);
    await commits(repo, "the beginning");
  },
);

const pathsOf = (...paths: readonly StepWord[]) =>
  paths.map((path) => checkpointPathSchema.parse(path));
const maySay =
  (ending: StepWord): Parameters<Checkpoints["stage"]>[2] =>
  (file) =>
    !file.endsWith(ending);
/** Put forward, what `between` does done, and committed. */
const makes = async (
  told: Told,
  paths: ReturnType<typeof pathsOf>,
  leavesOut: StepWord,
  between: () => Promise<unknown>,
): Promise<Committing> => {
  const [{ checkpoints }, { folder }] = [asksOf(told), repoOf(told)];
  const staged = await checkpoints.stage(folder, paths, maySay(leavesOut));
  if (staged.is !== "staged") throw new Error(`nothing was put forward: ${staged.is}`);
  await between();
  return checkpoints.commit(folder, checkpointSubjectSchema.parse("records: some"), staged.tree);
};
const firstMade = kept<Committing>("a first checkpoint");
const secondMade = kept<Committing>("a second checkpoint");
const files = kept<Was["files"]>("the files as they were");
When(
  /^I make a checkpoint of "(?<file>[^"]+)" and the folder "(?<folder>[^"]+)", but nothing that ends in "(?<ending>[^"]+)"$/u,
  async (told: Told, file: StepWord, folder: StepWord, ending: StepWord) => {
    const [{ checkpoints }, repo] = [asksOf(told), repoOf(told)];
    files.set(told, filesOf(repo));
    const paths = pathsOf(file, folder);
    await expect(checkpoints.changed(repo.folder, paths)).resolves.toStrictEqual(paths);
    const made = await makes(told, paths, ending, () => Promise.resolve());
    firstMade.set(told, made);
    told.scene.commits.set("the first", await headOf(repo));
  },
);
When(
  /^I put "(?<mine>[^"]+)" forward for a second, and somebody else puts "(?<theirs>[^"]+)" forward before I commit it$/u,
  async (told: Told, mine: StepWord, theirs: StepWord) => {
    const addsTheirs = () => repoOf(told).git("add", "--", theirs);
    secondMade.set(told, await makes(told, pathsOf(mine), ".partial", addsTheirs));
  },
);
Then(
  /^the first made a commit of (?<names>".+"), and no other file$/u,
  async (told: Told, names: StepWord) => {
    const commit = commitOf(told, "the first");
    expect(firstMade.get(told)).toStrictEqual({ is: "committed", commit });
    const shown = await repoOf(told).git("show", "--format=", "--name-only", commit);
    expect(shown.split("\n").toSorted()).toStrictEqual(quoted(names).toSorted());
  },
);
Then("the second made none, and says that what was put forward had changed", async (told: Told) => {
  expect(secondMade.get(told)).toStrictEqual({ is: "changed" });
  await expect(headOf(repoOf(told))).resolves.toBe(commitOf(told, "the first"));
});
Then(
  /^once I've taken back what was put forward, nothing is, and (?<names>".+") are as they were, and not committed$/u,
  async (told: Told, names: StepWord) => {
    const [{ checkpoints }, repo] = [asksOf(told), repoOf(told)];
    await expect(checkpoints.unstage(repo.folder)).resolves.toBe("unstaged");
    const state = await checkpoints.state(repo.folder);
    expect(state).toStrictEqual({ branch: "records", merging: false, staged: [] });
    expect(filesOf(repo)).toStrictEqual(files.get(told));
    const status = await repo.git("status", "--porcelain", "--untracked-files=all");
    const left = status.split("\n").map((line) => line.trim().replace(/^\S+ /u, ""));
    expect(left.toSorted()).toStrictEqual(quoted(names).toSorted());
  },
);
