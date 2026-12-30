import { type Commit, commitSchema, type FilePath } from "dalbo-facts";
import type { Branches, BranchStart, DoSteps } from "dalbo-version-control";
import { addedFrom } from "./added.ts";
import { branchesAt } from "./branchesAt.ts";
import { headCommit } from "#src/history/commitAt.ts";
import { asCommitted, headOf, type Runner } from "#src/runner.ts";
import { stepsFor } from "./stepsFor.ts";

/**
 * A slice's branch in git (slice-002, Design §2). Its steps are made in one place, `stepsFor.ts`, whoever takes them
 * (slice-044, Design 2).
 */

/** A commit's first parent; for one with none, a root, where no branch starts, git fails. */
const parentOf = async ({ git }: Runner, cwd: FilePath, commit: Commit): Promise<Commit> => {
  const parent = await git(cwd, "rev-parse", "--verify", `${commit}^`);
  return commitSchema.parse(parent);
};

const ADDED = [
  "-r",
  "-z",
  "--no-abbrev",
  "--no-commit-id",
  "--ignore-submodules=none",
  "--diff-filter=A",
];
/** What `branch` began with, against `onto`: its first commit of its own, by first parents. */
const sliceStartIn =
  (runner: Runner): Branches["sliceStart"] =>
  async (cwd, branch, onto): Promise<BranchStart> => {
    const { git } = runner;
    const head = await headCommit(runner, cwd, branch);
    if (head === null) return { kind: "missing" };
    const from = await headCommit(runner, cwd, onto);
    if (from === null) return { kind: "onto-missing" };
    const line = ["--reverse", "--first-parent", headOf(branch), `^${headOf(onto)}`];
    const own = await git(cwd, "rev-list", ...line);
    const first = /^\S+/u.exec(own);
    if (first === null) return { kind: "empty" };
    const commit = commitSchema.parse(first[0]);
    const parent = await parentOf(runner, cwd, commit);
    const added = await git(cwd, "diff-tree", ...ADDED, parent, commit);
    return { kind: "began", commit, parent, added: addedFrom(added) };
  };

/** `byHand` takes a start's steps where it's handed nothing that runs them. */
export const gitBranches = (runner: Runner, byHand: DoSteps): Branches => ({
  sliceStart: sliceStartIn(asCommitted(runner)),
  branchesAt: branchesAt(asCommitted(runner)),
  startSlice: (cwd, asked, doSteps) => (doSteps ?? byHand)(stepsFor(cwd, asked)),
});
