import { shownWords } from "dalbo-brands";
import { type BranchName, type Commit, commitSchema, type FilePath } from "dalbo-facts";
import {
  type Branches,
  type BranchStart,
  type DoSteps,
  VersionControlFailedError,
} from "dalbo-version-control";
import { z } from "zod";
import { addedFrom } from "./added.ts";
import { branchesAt } from "./branchesAt.ts";
import { headOf, outputOf, type Runner } from "#src/runner.ts";
import { stepsFor } from "./stepsFor.ts";

/**
 * A slice's branch in git (slice-002, Design §2). Its steps are made in one place, `stepsFor.ts`, whoever takes them
 * (slice-044, Design 2).
 */

/** What the pattern's named group matched. */
const parentMatchSchema = z.strictObject({ parent: commitSchema });

/** A branch's head, or null when it isn't there (`--quiet`: exit 1, nothing printed). */
export const headCommit = async (
  { run }: Runner,
  cwd: FilePath,
  branch: BranchName,
): Promise<Commit | null> => {
  const asked = ["rev-parse", "--verify", "--quiet", `${headOf(branch)}^{commit}`];
  const { args, result } = await run(cwd, null, asked);
  return result.code === 1 && result.stdout.trim() === ""
    ? null
    : commitSchema.parse(outputOf(args, result));
};

/** A commit's first parent; a throw for a commit with none (a root, where no branch starts). */
const parentOf = async ({ git }: Runner, cwd: FilePath, commit: Commit): Promise<Commit> => {
  const line = await git(cwd, "rev-list", "--parents", "-n", "1", commit);
  const parent = /^\S+ (?<parent>\S+)/u.exec(line);
  if (parent === null) {
    // fails loudly: a history no start of ours leaves
    throw new VersionControlFailedError(
      shownWords(`git: ${commit} has no parent, so no branch starts there`),
    );
  }
  return parentMatchSchema.parse(parent.groups).parent;
};

const ADDED = ["-r", "-z", "--no-abbrev", "--no-commit-id", "--diff-filter=A"];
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
  sliceStart: sliceStartIn(runner),
  branchesAt: branchesAt(runner),
  startSlice: (cwd, asked, doSteps) => (doSteps ?? byHand)(stepsFor(cwd, asked)),
});
