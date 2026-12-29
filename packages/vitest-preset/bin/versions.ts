import type { ReadsVersions } from "dalbo-version-control";
import {
  gitChangedSince,
  gitHistory,
  gitWorkingFolder,
  runnerOver,
} from "dalbo-version-control-git";
import { startsPrograms } from "dalbo-version-control-git/node";

/** Version control for `pnpm quick`, a check's run and the dailies, put together with git: the one file here that knows which it is (slice-066a). What it gives has the interface's types. */

const runner = runnerOver(startsPrograms({ ...process.env, LC_ALL: "C" }));
export const versions: ReadsVersions = {
  folder: gitWorkingFolder(runner),
  history: gitHistory(runner),
  changedSince: gitChangedSince(runner),
};
