import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { freeText } from "dalbo-brands";
import { tempFolder } from "dalbo-vitest-preset";
import { z } from "zod";
import { type LintOutput, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import type { FakeFiles } from "./fakePorts.ts";

/** What the real lint prints: of files given to it, by one check's own config (slices 038b, 063); and of the repo's config (slice-056). */

const PACKAGE = join(import.meta.dirname, "..", "..");
const ROOT = join(PACKAGE, "..", "..");
const OXLINT = join(ROOT, "node_modules", ".bin", "oxlint");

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

const rulesSchema = z.record(freeText("a rule's name"), z.json());
const configSchema = z.object({
  rules: rulesSchema,
  overrides: z.array(
    z.object({ files: z.array(freeText("the files it's for")), rules: rulesSchema.prefault({}) }),
  ),
});

/**
 * The repo's lint config as oxlint itself reads it: what the lint goes by, and nothing imported from outside the package.
 * It says `deny` where the config says `error`.
 */
export const printedConfig = (): z.output<typeof configSchema> => {
  const args = ["-c", "oxlint.config.ts", "--print-config"];
  return configSchema.parse(
    JSON.parse(spawnSync(OXLINT, args, { cwd: ROOT, encoding: "utf8" }).stdout),
  );
};
