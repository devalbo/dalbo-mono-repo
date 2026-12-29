import type { BranchName, Commit, FilePath } from "dalbo-facts";
import type { Context } from "#src/adapters/ports.ts";

/** The branch a start is on, the one it's from, and that one's commit now. */
export interface StartsOn {
  readonly branch: BranchName;
  readonly onto: BranchName;
  readonly ontoCommit: Commit;
}

/**
 * The commit a start's branch is from: `--onto`'s as it is now, for a branch still to be made; for one that's there, where it
 * began, which `--onto` may have moved on from since (slice-044, Design 7).
 */
export const startedFrom = async (
  { branches, history }: Context,
  root: FilePath,
  start: StartsOn,
): Promise<Commit> => {
  const head = await history.headOf(root, start.branch);
  if (head === null) return start.ontoCommit;
  const began = await branches.sliceStart(root, start.branch, start.onto);
  return began.kind === "began" ? began.parent : head;
};
