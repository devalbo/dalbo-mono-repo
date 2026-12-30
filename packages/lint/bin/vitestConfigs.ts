import { nodePortsAt } from "dalbo-limits/node-ports";
import { printReport, toolIn } from "dalbo-brands/print-report";
import { vitestConfigsRun } from "#src/repo/vitestConfigs.ts";
import { readAt } from "./versions.ts";

/** vitest-configs-by-preset, `node packages/lint/bin/vitestConfigs.ts [<root>] [--json]` (src/repo/vitestConfigs.ts). */

await printReport(
  {
    checker: "vitest-configs-by-preset",
    measuredBy: [toolIn(new URL("../", import.meta.url), "oxc-parser")],
    readAt,
  },
  (argv) => vitestConfigsRun(argv, nodePortsAt),
);
