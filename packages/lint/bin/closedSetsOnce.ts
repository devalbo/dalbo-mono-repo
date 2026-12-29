/** From bfg-mono-repo's tooling/scripts/bin/closedSetsOnce.ts at 7ce6e0de0. */
import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { spelledOnceRun } from "#src/repo/spelledOnce.ts";
import { readAt } from "./versions.ts";

/** closed-sets-spelled-once, `node packages/lint/bin/closedSetsOnce.ts [<root>] [--json]` (src/repo/spelledOnce.ts). */

await printReport(
  {
    checker: "closed-sets-spelled-once",
    measuredBy: [toolIn(new URL("../", import.meta.url), "oxc-parser")],
    readAt,
  },
  (argv) => spelledOnceRun(argv, nodePortsAt),
);
