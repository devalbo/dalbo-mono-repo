import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { linksPrintedSchema } from "../src/repo/docLinks.ts";
import type { LinksPorts } from "../src/repo/docLinks.ts";

/** The real linkinator: the command's, and the integration test's. */

const LINKINATOR = join(import.meta.dirname, "..", "node_modules", ".bin", "linkinator");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
export const linksAt: LinksPorts["linksAt"] = (root, words) => {
  const { stdout, error } = spawnSync(LINKINATOR, words, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return linksPrintedSchema.parse(error === undefined ? stdout : "");
};
