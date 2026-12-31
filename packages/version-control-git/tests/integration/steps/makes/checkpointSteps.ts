import type { Committing } from "dalbo-version-control";
import { Given, Then, When } from "quickpickle";
import { checkpointed, pathsOf } from "#tests/helpers/real/made/checkpointed.ts";
import { expect } from "vitest";
import { filesOf, type Was } from "#tests/helpers/real/made/was.ts";
import { commits, headOf, writes } from "#tests/helpers/real/repo.ts";
import { asksOf, beginsOn, commitOf, kept, repoOf, type Told } from "#tests/helpers/real/scene.ts";
import { quoted, type StepWord } from "#tests/helpers/real/words.ts";
import { valueOf } from "dalbo-version-control/shared-test";

/** Some of what's changed committed, and nothing else (slice-066). */

Given(
  /^a (?<system>\w+) repo on "(?<branch>[^"]+)" that has committed (?<names>".+")$/u,
  async (told: Told, system: StepWord, branch: StepWord, names: StepWord) => {
    const repo = await beginsOn(told, system, branch);
    for (const file of quoted(names)) writes(repo, file, `${file} as it was\n`);
    await commits(repo, "the beginning");
  },
);

const firstMade = kept<Committing>("a first checkpoint");
const secondMade = kept<Committing>("a second checkpoint");
const files = kept<Was["files"]>("the files as they were");
When(
  /^I make a checkpoint of "(?<file>[^"]+)" and the folder "(?<folder>[^"]+)", but nothing that ends in "(?<ending>[^"]+)"$/u,
  async (told: Told, file: StepWord, folder: StepWord, ending: StepWord) => {
    const [{ checkpoints }, repo] = [asksOf(told), repoOf(told)];
    files.set(told, filesOf(repo));
    const paths = pathsOf(file, folder);
    await expect(valueOf(checkpoints.changed(repo.folder, paths))).resolves.toStrictEqual(paths);
    const made = await checkpointed(checkpoints, repo.folder, {
      paths,
      leavesOut: ending,
      between: null,
    });
    firstMade.set(told, made);
    const head = await headOf(repo);
    told.scene.commits.put("the first", head);
  },
);
When(
  /^I put "(?<mine>[^"]+)" forward for a second, and somebody else puts "(?<theirs>[^"]+)" forward before I commit it$/u,
  async (told: Told, mine: StepWord, theirs: StepWord) => {
    const addsTheirs = async (): Promise<void> => {
      await repoOf(told).git("add", "--", theirs);
    };
    const [{ checkpoints }, { folder }] = [asksOf(told), repoOf(told)];
    const asked = { paths: pathsOf(mine), leavesOut: null, between: addsTheirs };
    await secondMade.from(told, checkpointed(checkpoints, folder, asked));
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
    await expect(valueOf(checkpoints.unstage(repo.folder))).resolves.toBe("unstaged");
    const state = await valueOf(checkpoints.state(repo.folder));
    expect(state).toStrictEqual({ branch: "records", merging: false, staged: [] });
    expect(filesOf(repo)).toStrictEqual(files.get(told));
    const status = await repo.git("status", "--porcelain", "--untracked-files=all");
    const left = status.split("\n").map((line) => line.trim().replace(/^\S+ /u, ""));
    expect(left.toSorted()).toStrictEqual(quoted(names).toSorted());
  },
);
