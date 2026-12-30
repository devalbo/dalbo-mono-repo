import type { WorkingFolder } from "dalbo-version-control";
import { gitWorkingFolder, runnerOver } from "dalbo-version-control-git";
import { startsPrograms } from "dalbo-version-control-git/node";

/** Version control for `pnpm codemod`, put together with git: the one file here that knows which it is (slice-066a). What it gives has the interface's types. */

export const folder: WorkingFolder = gitWorkingFolder(
  runnerOver(startsPrograms({ ...process.env, LC_ALL: "C" })),
);
