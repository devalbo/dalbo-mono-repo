import type { StartsProgram } from "dalbo-version-control";
import { commits, type Repo, writes } from "#tests/helpers/real/repo.ts";
import type { StepWord } from "#tests/helpers/real/words.ts";

/** A repo where something has stopped half way, by a conflict in "both.txt" (slice-066). */

export const BOTH = "both.txt";

const STOPPED = 1;
type Ended = Awaited<ReturnType<StartsProgram>>;
/** Does what has to stop by a conflict: one that goes through, or fails some other way, is a scenario that isn't what it says. */
export const stopsAt = async (repo: Repo, ...words: readonly StepWord[]): Promise<void> => {
  const { code, stdout, stderr }: Ended = await repo.tries(words);
  if (code !== STOPPED || !`${stdout}${stderr}`.includes("CONFLICT"))
    throw new Error(`git ${words.join(" ")} didn't stop by a conflict: ${stdout}${stderr}`);
};

/** "both.txt" changed two ways from "was", on "theirs" and then on this branch, each its own commit. */
export const parts = async (repo: Repo): Promise<void> => {
  const here = await repo.git("branch", "--show-current");
  writes(repo, BOTH, "was\n");
  await commits(repo, "as it was");
  await repo.git("switch", "--quiet", "--create", "theirs");
  writes(repo, BOTH, "them\n");
  await commits(repo, "as they have it");
  await repo.git("switch", "--quiet", here);
  writes(repo, BOTH, "us\n");
  await commits(repo, "as we have it");
};
/** And "theirs" being merged, stopped. */
export const mergeStopped = async (repo: Repo): Promise<void> => {
  await parts(repo);
  await stopsAt(repo, "merge", "theirs");
};
/** And its one commit being put on this branch, stopped. */
export const pickStopped = async (repo: Repo): Promise<void> => {
  await parts(repo);
  await stopsAt(repo, "cherry-pick", "theirs");
};
/** And an earlier commit of this branch being taken back, stopped. */
export const revertStopped = async (repo: Repo): Promise<void> => {
  await parts(repo);
  writes(repo, BOTH, "us again\n");
  await commits(repo, "as we have it now");
  await stopsAt(repo, "revert", "--no-edit", "HEAD~1");
};
/** What's stopped finished, by a person. */
export const settles = async (repo: Repo): Promise<void> => {
  writes(repo, BOTH, "settled\n");
  await commits(repo, "settled");
};
