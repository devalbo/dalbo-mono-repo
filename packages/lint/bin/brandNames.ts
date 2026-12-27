import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { brandNamesRun } from "#src/repo/brandNamesRun.ts";

/** brand-names, `node packages/lint/bin/brandNames.ts [<root>] [--json]` (src/repo/brandNamesRun.ts). */

await printReport(
  { checker: "brand-names", measuredBy: [toolIn(new URL("../", import.meta.url), "oxc-parser")] },
  (argv) => brandNamesRun(argv, nodePortsAt),
);
