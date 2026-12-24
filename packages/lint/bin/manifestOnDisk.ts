import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { ManifestAt } from "#src/codeSmells/rules/manifests.ts";

/** A folder's package.json, read from the disk, for the plugins oxlint loads from here. */

const jsonIn = (path: ReturnType<typeof join>): unknown => {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
};

export const manifestAt: ManifestAt = (folder) => {
  const path = join(folder, "package.json");
  return existsSync(path) ? { folder, json: jsonIn(path) } : null;
};
