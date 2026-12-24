import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ManifestAt } from "../src/codeSmells/rules/manifests.ts";
import { smellsPluginBy } from "../src/codeSmells/rules/smellsPlugin.ts";

/** code-smells' plugin, as oxlint loads it (src/codeSmells/oxlint.json): the one place its rules read the disk. */

const jsonIn = (path: ReturnType<typeof join>): unknown => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};

const manifestAt: ManifestAt = (folder) => {
  const path = join(folder, "package.json");
  return existsSync(path) ? { folder, json: jsonIn(path) } : null;
};

export default smellsPluginBy(manifestAt);
