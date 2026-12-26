import { openSharedDalboFolder } from "#src/open/openShared.ts";
import type { SharedDalboFolder } from "#src/sharedDalboFolder.contract.ts";
import { needsOnNode, type OnNode } from "./onNode.ts";

/**
 * The one interface, opened once in a process (slice-031h2): Vitest loads this module afresh for each project's config, and each
 * would be another suite. So it's kept on the process and not in the module.
 */

declare global {
  var dalboSharedFolder: SharedDalboFolder | undefined;
}

export const onThisProcess = (given: OnNode): SharedDalboFolder => {
  globalThis.dalboSharedFolder ??= openSharedDalboFolder(needsOnNode(given));
  return globalThis.dalboSharedFolder;
};
