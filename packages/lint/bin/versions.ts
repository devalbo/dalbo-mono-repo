import { type Conflicts, type Depths, type ReadsVersions, readAtOf } from "dalbo-version-control";
import {
  everHeld,
  gitChangedSince,
  gitHistory,
  gitWorkingFolder,
  runnerOver,
} from "dalbo-version-control-git";
import { gitConflicts, startsPrograms } from "dalbo-version-control-git/node";

/** Version control for these checks, put together with git: the one file here that knows which it is (slice-066a). What it gives has the interface's types. */

const runner = runnerOver(startsPrograms({ ...process.env, LC_ALL: "C" }));
export const versions: ReadsVersions = {
  folder: gitWorkingFolder(runner),
  history: gitHistory(runner),
  changedSince: gitChangedSince(runner),
};
/** What git alone answers, for lists-held. */
export const depths: Pick<Depths, "everHeld"> = { everHeld: everHeld(runner) };
/** A merge that's stopped, for `pnpm imports:by-name`: the one of these that writes. */
export const conflicts: Conflicts = gitConflicts(runner);
/** What a checker's `--json` says it read, asked for by `printReport`. */
export const readAt = readAtOf(versions.folder);
