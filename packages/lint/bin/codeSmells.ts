/** From bfg-mono-repo's tooling/scripts/bin/codeSmells.ts at 7ce6e0de0. */
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { LIST_FILE } from "../src/codeSmells/check.ts";
import { codeSmellsRun } from "../src/codeSmells/command.ts";
import type { SmellsPorts } from "../src/codeSmells/command.ts";
import { lintOutputSchema } from "../src/codeSmells/counts.ts";

/** code-smells, `node packages/lint/bin/codeSmells.ts` (src/codeSmells/command.ts). */

const PACKAGE = join(import.meta.dirname, "..");
const OXLINT = join(PACKAGE, "..", "..", "node_modules", ".bin", "oxlint");
const CONFIG = join(PACKAGE, "src", "codeSmells", "oxlint.json");

/** Whatever it ends with: what it printed is judged, and nothing printed is said as that. */
const lintAt: SmellsPorts["lintAt"] = (root, files) => {
  const { stdout, error } = spawnSync(OXLINT, ["-c", CONFIG, "--format", "json", ...files], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: Number.POSITIVE_INFINITY,
  });
  return lintOutputSchema.parse(error === undefined ? stdout : "");
};

const { exit, lines } = codeSmellsRun(process.argv.slice(2), {
  portsAt: nodePortsAt,
  lintAt,
  writeList: (root, text) => {
    writeFileSync(join(root, LIST_FILE), text);
  },
});
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = exit;
