import { type Commit, commitSchema, type FilePath } from "dalbo-facts";
import type { Answer, Branches, BranchStart, DoSteps } from "dalbo-version-control";
import { answered, onward, readAs } from "#src/answering.ts";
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
const parentOf = async (
  { git }: Runner,
  cwd: FilePath,
  commit: Commit,
): Promise<Answer<Commit>> => {
  const parent = await git(cwd, "rev-parse", "--verify", `${commit}^`);
  return readAs(parent, (hash) => commitSchema.parse(hash));
};

const ADDED = [
  "-r",
  "-z",
  "--no-abbrev",
  "--no-commit-id",
  "--ignore-submodules=none",
  "--diff-filter=A",
];
/** A branch that began with this commit: where from, and what it added. */
const beganWith = async (
  runner: Runner,
  cwd: FilePath,
  commit: Commit,
): Promise<Answer<BranchStart>> => {
  const parent = await parentOf(runner, cwd, commit);
  if (parent.is === "failed") return parent;
  const added = await runner.git(cwd, "diff-tree", ...ADDED, parent.answer, commit);
  return readAs(onward(added, addedFrom), (files): BranchStart => ({
    kind: "began",
    commit,
    parent: parent.answer,
    added: files,
  }));
};
/** What `branch` began with, against `onto`: its first commit of its own, by first parents. */
const sliceStartIn =
  (runner: Runner): Branches["sliceStart"] =>
  async (cwd, branch, onto) => {
    const head = await headCommit(runner, cwd, branch);
    if (head.is === "failed") return head;
    if (head.answer === null) return answered({ kind: "missing" });
    const from = await headCommit(runner, cwd, onto);
    if (from.is === "failed") return from;
    if (from.answer === null) return answered({ kind: "onto-missing" });
    const line = ["--reverse", "--first-parent", headOf(branch), `^${headOf(onto)}`];
    const own = await runner.git(cwd, "rev-list", ...line);
    if (own.is === "failed") return own;
    const first = /^\S+/u.exec(own.answer);
    if (first === null) return answered({ kind: "empty" });
    return beganWith(runner, cwd, commitSchema.parse(first[0]));
  };

/** `byHand` takes a start's steps where it's handed nothing that runs them. */
export const gitBranches = (runner: Runner, byHand: DoSteps): Branches => ({
  sliceStart: sliceStartIn(asCommitted(runner)),
  branchesAt: branchesAt(asCommitted(runner)),
  startSlice: (cwd, asked, doSteps) => (doSteps ?? byHand)(stepsFor(cwd, asked)),
});
