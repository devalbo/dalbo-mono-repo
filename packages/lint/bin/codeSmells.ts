/** From bfg-mono-repo's tooling/scripts/bin/codeSmells.ts at 7ce6e0de0. */
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { LIST_FILE } from "#src/codeSmells/check.ts";
import { codeSmellsRun } from "#src/codeSmells/command.ts";
import { lintAt } from "./oxlintAt.ts";

/** code-smells, `node packages/lint/bin/codeSmells.ts [--json]` (src/codeSmells/command.ts). */

await printReport(
  { checker: "code-smells", measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")] },
  (argv) =>
    codeSmellsRun(argv, {
      portsAt: nodePortsAt,
      lintAt,
      writeList: (root, text) => {
        writeFileSync(join(root, LIST_FILE), text);
      },
    }),
);
