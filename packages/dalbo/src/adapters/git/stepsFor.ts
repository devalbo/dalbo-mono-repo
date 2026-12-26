import type { FilePath } from "dalbo-facts";
import type { SliceStartAsked } from "#src/adapters/ports.ts";
import { type StartSteps, startStepsSchema } from "./startSteps.contract.ts";

/** A git step's own parts, as the list holds each. */
const git = { does: "run", program: "git", given: {} };

/** What `--in` adds round the rest: the folder with its mark, in the one act, and the install; last, the mark taken off. */
const roundOf = (cwd: FilePath, { onto, into }: SliceStartAsked) => {
  if (into === null) return { before: [], after: [] };
  const { folder, mark, install } = into;
  const made = ["worktree", "add", "--lock", "--reason", mark, "--detach", folder, onto];
  return {
    before: [
      { ...git, kind: "folder", at: cwd, words: made },
      ...(install === null ? [] : [{ does: "run", kind: "install", at: folder, ...install }]),
    ],
    after: [{ ...git, kind: "unmark-folder", at: cwd, words: ["worktree", "unlock", folder] }],
  };
};

/**
 * A start's steps, made here and nowhere else (slice-044, Design 2), so what's printed for a person and what dalbo runs
 * can't come to differ. A branch made already is switched to, not made again.
 */
export const stepsFor = (cwd: FilePath, asked: SliceStartAsked): StartSteps => {
  const { branch, onto, plan, made } = asked;
  const at = asked.into?.folder ?? cwd;
  const { before, after } = roundOf(cwd, asked);
  const branched = {
    ...git,
    kind: "branch",
    at,
    words: made ? ["switch", branch] : ["switch", "-c", branch, onto],
  };
  if (plan === null) return startStepsSchema.parse([...before, branched, ...after]);
  return startStepsSchema.parse([
    ...before,
    { does: "write", kind: "write-plan", at, path: plan.path, blob: plan.blob },
    branched,
    { ...git, kind: "add-plan", at, words: ["add", plan.path] },
    // The branch names the slice, so its commits don't (AGENTS.md; slice-029, Design 1).
    { ...git, kind: "commit-plan", at, words: ["commit", "-m", "plan: approved"] },
    ...after,
  ]);
};
