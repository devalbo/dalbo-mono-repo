import { homedir } from "node:os";
import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { SharedDalboFolderWithUsualTimes } from "#src/heaviest.contract.ts";
import { checkRunSchema } from "#src/sharedRecord.contract.ts";
import { type Checked, needsOnNode, type OnNode } from "./onNode.ts";
import { folderPathSchema } from "./places.ts";

/**
 * The one interface, opened once in a process (slice-031h2): Vitest loads this module afresh for each project's config, and each
 * would be another suite. So it's kept on the process and not in the module.
 */

declare global {
  var dalboSharedFolder: SharedDalboFolderWithUsualTimes | undefined;
}

export const onThisProcess = (given: OnNode): SharedDalboFolderWithUsualTimes => {
  globalThis.dalboSharedFolder ??= openSharedDalboFolder(needsOnNode(given));
  return globalThis.dalboSharedFolder;
};

/** What a suite started by itself says it checks: this folder, with git asked nothing. */
const hereAlone = (): Checked => ({
  folder: checkRunSchema.shape.folder.parse(process.cwd()),
  branch: null,
  commit: null,
  uncommitted: null,
});

/** `~/.dalbo`, by its one interface: the one place that asks where the home is. */
export const sharedDalboFolder = (
  checked: Checked = hereAlone(),
): SharedDalboFolderWithUsualTimes =>
  onThisProcess({ home: folderPathSchema.parse(homedir()), checked });
