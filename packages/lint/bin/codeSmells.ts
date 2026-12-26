/** From bfg-mono-repo's tooling/scripts/bin/codeSmells.ts at 7ce6e0de0. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { LIST_FILE } from "../src/codeSmells/check.ts";
import { codeSmellsRun } from "../src/codeSmells/command.ts";
import { lintAt } from "./oxlintAt.ts";

/** code-smells, `node packages/lint/bin/codeSmells.ts` (src/codeSmells/command.ts). */

const { exit, lines } = codeSmellsRun(process.argv.slice(2), {
  portsAt: nodePortsAt,
  lintAt,
  writeList: (root, text) => {
    writeFileSync(join(root, LIST_FILE), text);
  },
});
for (const line of lines) process.stdout.write(`${line}\n`);
process.exitCode = exit;
