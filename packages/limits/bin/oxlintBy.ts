import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { type LintAt, lintOfSome, lintOutputSchema } from "#src/reading/ruleOutput.ts";

/** The lint, run with one check's own rule, by the oxlint.json in its folder of src/. */

const PACKAGE = join(import.meta.dirname, "..");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
export const lintBy = (check: "nakedTypes" | "partRules" | "startsGit"): LintAt =>
  lintOfSome((root, files) => {
    const config = join(PACKAGE, "src", check, "oxlint.json");
    const { stdout, error } = spawnSync(OXLINT, ["-c", config, "--format", "json", ...files], {
      cwd: root,
      encoding: "utf8",
      maxBuffer: Number.POSITIVE_INFINITY,
    });
    // Nothing printed where it couldn't be started.
    return lintOutputSchema.parse(error === undefined ? stdout : "");
  });
