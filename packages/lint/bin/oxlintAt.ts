import { spawnSync } from "node:child_process";
import { join } from "node:path";
import type { SmellsPorts } from "../src/codeSmells/command.ts";
import { lintOutputSchema } from "../src/codeSmells/counts.ts";

/** The real oxlint, by code-smells' own config: the command's, and the integration test's. */

const PACKAGE = join(import.meta.dirname, "..");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");
const CONFIG = join(PACKAGE, "src", "codeSmells", "oxlint.json");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
export const lintAt: SmellsPorts["lintAt"] = (root, files) => {
  const { stdout, error } = spawnSync(OXLINT, ["-c", CONFIG, "--format", "json", ...files], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return lintOutputSchema.parse(error === undefined ? stdout : "");
};
