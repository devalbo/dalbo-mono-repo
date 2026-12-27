import { readFileSync, statSync } from "node:fs";
import { boundariesPluginBy } from "#src/plugins/packageBoundaryPlugin.ts";
import { manifestAt } from "./manifestOnDisk.ts";

/** The boundaries plugin, as oxlint loads it (oxlint.dailies.config.ts): the one place its rules read the disk. */
export default boundariesPluginBy(manifestAt, {
  has: (file) => statSync(file, { throwIfNoEntry: false })?.isFile() === true,
  read: (file) => readFileSync(file, "utf8"),
});
