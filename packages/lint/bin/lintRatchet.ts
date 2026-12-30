import { printReport, toolIn } from "dalbo-brands/print-report";
import { lintRatchetRun } from "#src/codeSmells/lintRatchet/command.ts";
import { lintPortsAt } from "./listPorts.ts";
import { readAt } from "./versions.ts";

/** lint-counts, `node packages/lint/bin/lintRatchet.ts [--json]` (src/codeSmells/lintRatchet/command.ts). */

await printReport(
  {
    checker: "lint-counts",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")],
    readAt,
  },
  (argv) => lintRatchetRun(argv, lintPortsAt),
);
