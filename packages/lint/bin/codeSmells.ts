/** From bfg-mono-repo's tooling/scripts/bin/codeSmells.ts at 7ce6e0de0. */
import { printReport, toolIn } from "dalbo-brands/print-report";
import { bothLowered } from "#src/codeSmells/bothLowered.ts";
import { codeSmellsRun } from "#src/codeSmells/command.ts";
import { lintRatchetRun } from "#src/codeSmells/lintRatchet/command.ts";
import { lintPortsAt, smellsPortsAt } from "./listPorts.ts";

/** code-smells, `node packages/lint/bin/codeSmells.ts [--json]` (src/codeSmells/command.ts); its `--today` lowers lint-counts' list too. */

await printReport(
  { checker: "code-smells", measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")] },
  (argv) =>
    bothLowered(argv, {
      smells: () => codeSmellsRun(argv, smellsPortsAt),
      lint: () => lintRatchetRun(argv, lintPortsAt),
    }),
);
