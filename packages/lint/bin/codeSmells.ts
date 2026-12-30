/** From bfg-mono-repo's tooling/scripts/bin/codeSmells.ts at 7ce6e0de0. */
import { printReport, toolIn } from "dalbo-brands/print-report";
import { codeSmellsRun } from "#src/codeSmells/command.ts";
import { smellsPortsAt } from "./listPorts.ts";
import { readAt } from "./versions.ts";

/** code-smells, `node packages/lint/bin/codeSmells.ts [--json]` (src/codeSmells/command.ts). */

await printReport(
  {
    checker: "code-smells",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")],
    readAt,
  },
  (argv) => codeSmellsRun(argv, smellsPortsAt),
);
