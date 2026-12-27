import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { SmellsPorts } from "#src/codeSmells/command.ts";
import { lintOutputSchema } from "#src/codeSmells/counts.ts";
import type { LintPorts } from "#src/codeSmells/lintRatchet/command.ts";
import { configPrintedSchema } from "#src/codeSmells/lintRatchet/measured.ts";

/** The real oxlint, by code-smells' own config and by the dailies': the commands', and the integration tests'. */

const PACKAGE = join(import.meta.dirname, "..");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");
const CONFIG = join(PACKAGE, "src", "codeSmells", "oxlint.json");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
const printedBy = (
  root: Parameters<SmellsPorts["lintAt"]>[0],
  ...args: Readonly<Parameters<typeof join>>
) => {
  const { stdout, error } = spawnSync(OXLINT, args, {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return error === undefined ? stdout : "";
};

export const lintAt: SmellsPorts["lintAt"] = (root, files) =>
  lintOutputSchema.parse(printedBy(root, "-c", CONFIG, "--format", "json", ...files));

/** What lint-counts reads by oxlint: without `--type-aware` the rules that need types don't run, and nothing says so. */
export const lintRatchetPorts: Pick<LintPorts, "lintAt" | "lintBy" | "configAt"> = {
  lintAt: (root, files) =>
    lintOutputSchema.parse(
      printedBy(
        root,
        "--type-aware",
        "-c",
        "oxlint.dailies.config.ts",
        "--format",
        "json",
        ...files,
      ),
    ),
  lintBy: (root, config, files) => {
    const folder = mkdtempSync(join(tmpdir(), "dalbo-lint-"));
    const at = join(folder, "oxlint.json");
    try {
      writeFileSync(at, config);
      return lintOutputSchema.parse(printedBy(root, "-c", at, "--format", "json", ...files));
    } finally {
      rmSync(folder, { recursive: true, force: true });
    }
  },
  configAt: (root, config) =>
    configPrintedSchema.parse(printedBy(root, "-c", config, "--print-config")),
};
