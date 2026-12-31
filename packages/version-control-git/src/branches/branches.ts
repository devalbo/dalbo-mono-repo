import { type BranchName, type Commit, commitSchema, type FilePath } from "dalbo-facts";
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
/** A branch that began with this commit: where from, and what it added; `empty` with none. */
const beganWith = async (
  runner: Runner,
  cwd: FilePath,
  commit: Commit | null,
): Promise<Answer<BranchStart>> => {
  if (commit === null) return answered({ kind: "empty" });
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
/** The first commit `branch` has of its own, by first parents, that `onto` hasn't; null where it has none. */
const firstOf = async (
  { git }: Runner,
  cwd: FilePath,
  [branch, onto]: readonly [BranchName, BranchName],
): Promise<Answer<Commit | null>> => {
  const line = ["--reverse", "--first-parent", headOf(branch), `^${headOf(onto)}`];
  const own = await git(cwd, "rev-list", ...line);
  return readAs(own, (said) => commitSchema.nullable().parse(/^\S+/u.exec(said)?.[0] ?? null));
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
    const first = await firstOf(runner, cwd, [branch, onto]);
    return onward(first, (commit) => beganWith(runner, cwd, commit));
  };

/** `byHand` takes a start's steps where it's handed nothing that runs them. */
export const gitBranches = (runner: Runner, byHand: DoSteps): Branches => ({
  sliceStart: sliceStartIn(asCommitted(runner)),
  branchesAt: branchesAt(asCommitted(runner)),
  startSlice: (cwd, asked, doSteps) => (doSteps ?? byHand)(stepsFor(cwd, asked)),
});
