import type {
  Branches,
  ChangedSince,
  Checkpoints,
  Conflicts,
  Depths,
  History,
  StartLooks,
  StartsProgram,
  TriedMerges,
  WorkingFolder,
} from "dalbo-version-control";
import {
  everHeld,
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
import { commitByFiles, gitConflicts } from "dalbo-version-control-git/node";

/** All that can be asked of a system, by the interfaces alone (slice-066). */
export interface Asks {
  readonly folder: WorkingFolder;
  readonly changedSince: ChangedSince;
  readonly history: History;
  readonly depths: Depths;
  readonly conflicts: Conflicts;
  readonly branches: Branches;
  readonly looks: StartLooks;
  readonly checkpoints: Checkpoints;
  readonly merges: TriedMerges;
}

/** Of git, on whatever starts programs. A start's steps are run by whoever starts one here, so nobody is ever left them to do by hand. */
export const gitAsks = (starts: StartsProgram): Asks => {
  const runner = runnerOver(starts);
  return {
    folder: gitWorkingFolder(runner),
    changedSince: gitChangedSince(runner),
    history: gitHistory(runner),
    depths: { atByFiles: commitByFiles, everHeld: everHeld(runner), hashOf: hashOf(runner) },
    conflicts: gitConflicts(runner),
    branches: gitBranches(runner, () => Promise.resolve({ is: "printed" })),
    looks: startLooks(runner),
    checkpoints: gitCheckpoints(runner),
    merges: gitTriedMerges(runner),
  };
};
