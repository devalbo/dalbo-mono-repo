import { type StartSteps, startStepsSchema } from "./startSteps.contract.ts";
import type { FilePath } from "dalbo-facts";
import type { SliceStartAsked } from "#src/adapters/ports.ts";

/**
 * A start's steps, made here and nowhere else (slice-044, Design 2), so what's printed for a person and what dalbo runs
 * can't come to differ. A branch made already is switched to, not made again.
 */
export const stepsFor = (at: FilePath, asked: SliceStartAsked): StartSteps => {
  const { branch, onto, plan, made } = asked;
  const git = { does: "run", at, program: "git", given: {} };
  const branched = {
    ...git,
    kind: "branch",
    words: made ? ["switch", branch] : ["switch", "-c", branch, onto],
  };
  if (plan === null) return startStepsSchema.parse([branched]);
  return startStepsSchema.parse([
    { does: "write", kind: "write-plan", at, path: plan.path, blob: plan.blob },
    branched,
    { ...git, kind: "add-plan", words: ["add", plan.path] },
    // The branch names the slice, so its commits don't (AGENTS.md; slice-029, Design 1).
    { ...git, kind: "commit-plan", words: ["commit", "-m", "plan: approved"] },
  ]);
};
