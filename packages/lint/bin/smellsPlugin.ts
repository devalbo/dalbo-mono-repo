import { smellsPluginBy } from "#src/codeSmells/rules/smellsPlugin.ts";
import { manifestAt } from "./manifestOnDisk.ts";

/** code-smells' plugin, as oxlint loads it (src/codeSmells/oxlint.json), its manifests read from the disk. */
export default smellsPluginBy(manifestAt);
