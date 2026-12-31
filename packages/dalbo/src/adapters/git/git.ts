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
import { type DoSteps, readAtOf, type ReadsVersions } from "dalbo-version-control";
import type { Context, ContextVersions, Processes } from "#src/adapters/ports.ts";
import { startsPrograms } from "./startsPrograms.ts";
import {
  branchesValues,
  checkpointsValues,
  folderValues,
  historyValues,
  mergesValues,
  startLooksValues,
  valueOf,
} from "./values.ts";

/**
 * Version control put together with git, on whatever runs processes: the one place in dalbo that knows which system it is (slice-066,
 * Design 8). What git is asked is `dalbo-version-control-git`'s.
 */

interface GitAnswers extends Pick<ReadsVersions, "changedSince" | "history"> {
  readonly workingFolder: ReadsVersions["folder"];
  /** What each checker's `--json` says it read, asked by whoever prints one. */
  readonly readAt: ReturnType<typeof readAtOf>;
}
/** Its answers as they are, for a program that says itself what it does without one (slice-057o): the checks', and dalbo's own scan. */
export const gitAnswers = (processes: Pick<Processes, "run">): GitAnswers => {
  const runner = runnerOver(startsPrograms(processes));
  const workingFolder = gitWorkingFolder(runner);
  return {
    workingFolder,
    history: gitHistory(runner),
    changedSince: gitChangedSince(runner),
    readAt: readAtOf(workingFolder),
  };
};

/** All that dalbo's commands ask of it but a slice's branch, which somebody has to take the steps of: a failure ends the command. */
export const gitAsked = (
  processes: Pick<Processes, "run">,
): Omit<ContextVersions, "branches"> & Pick<Context, "checkpoints" | "merges"> => {
  const runner = runnerOver(startsPrograms(processes));
  const hash = hashOf(runner);
  return {
    workingFolder: folderValues(gitWorkingFolder(runner)),
    history: historyValues(gitHistory(runner)),
    depths: { hashOf: (cwd, text) => valueOf(hash(cwd, text)) },
    startLooks: startLooksValues(startLooks(runner)),
    checkpoints: checkpointsValues(gitCheckpoints(runner)),
    merges: mergesValues(gitTriedMerges(runner)),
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
): ContextVersions["branches"] => {
  const runner = runnerOver(startsPrograms(processes));
  return branchesValues(gitBranches(runner, byHand));
};
