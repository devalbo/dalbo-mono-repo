import {
  gitBranches,
  gitChangedSince,
  gitCheckpoints,
  gitHistory,
  gitTriedMerges,
  gitWorkingFolder,
  hashOf,
  runnerOver,
  startLooks,
} from "dalbo-version-control-git";
import type { DoSteps, ReadsVersions } from "dalbo-version-control";
import type { Context, ContextVersions, Processes } from "#src/adapters/ports.ts";
import { startsPrograms } from "./startsPrograms.ts";

/**
 * Version control put together with git, on whatever runs processes: the one place in dalbo that knows which system it is (slice-066,
 * Design 8). What git is asked is `dalbo-version-control-git`'s.
 */

/** All that's asked of it but a slice's branch, which somebody has to take the steps of. */
export const gitAsked = (
  processes: Pick<Processes, "run">,
): Omit<ContextVersions, "branches"> &
  Pick<Context, "checkpoints" | "merges"> &
  Pick<ReadsVersions, "changedSince"> => {
  const runner = runnerOver(startsPrograms(processes));
  return {
    workingFolder: gitWorkingFolder(runner),
    history: gitHistory(runner),
    changedSince: gitChangedSince(runner),
    depths: { hashOf: hashOf(runner) },
    startLooks: startLooks(runner),
    checkpoints: gitCheckpoints(runner),
    merges: gitTriedMerges(runner),
  };
};

/**
 * A slice's branch, found and made. The one write, its first commit, is the maintainer's for now, so `byHand` has the commands printed
 * for them, where a start is handed nothing that runs them (slice-002, Design §3; devalbo, 2026-12-06: "have me do the git commits for
 * now, and we can have dalbo take over as we progress").
 */
export const gitBranchesBy = (
  processes: Pick<Processes, "run">,
  byHand: DoSteps,
): ContextVersions["branches"] => gitBranches(runnerOver(startsPrograms(processes)), byHand);
