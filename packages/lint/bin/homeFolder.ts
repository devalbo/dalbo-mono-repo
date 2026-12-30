import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { homeFolderRun } from "#src/repo/homeFolder.ts";
import { readAt } from "./versions.ts";

/** one-way-to-home, `node packages/lint/bin/homeFolder.ts [<root>] [--json]` (src/repo/homeFolder.ts). */

await printReport(
  {
    checker: "one-way-to-home",
    measuredBy: [toolIn(new URL("../", import.meta.url), "oxc-parser")],
    readAt,
  },
  (argv) => homeFolderRun(argv, nodePortsAt),
);
