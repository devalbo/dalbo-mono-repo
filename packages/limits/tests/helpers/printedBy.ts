import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { tempFolder } from "dalbo-vitest-preset";
import { type LintOutput, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import type { FakeFiles } from "./fakePorts.ts";

/** Files given to the real lint, by one check's own config (slices 038b, 063). */

const PACKAGE = join(import.meta.dirname, "..", "..");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");

/** What the lint prints of `files`, each written under a folder of its own. */
export const printedBy = (
  check: "nakedTypes" | "partRules" | "startsGit",
  files: FakeFiles,
): LintOutput => {
  const root = tempFolder("dalbo-linted-");
  for (const [file, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), text);
  }
  const config = join(PACKAGE, "src", check, "oxlint.json");
  const args = ["-c", config, "--format", "json", ...Object.keys(files)];
  return lintOutputSchema.parse(spawnSync(OXLINT, args, { cwd: root, encoding: "utf8" }).stdout);
};
