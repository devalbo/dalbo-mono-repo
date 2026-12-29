import { printReport, toolIn } from "dalbo-brands/print-report";
import { nakedTypesRun } from "#src/nakedTypes/command.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { lintBy } from "./oxlintBy.ts";
import { readAt } from "./versions.ts";

/** naked-types, `node packages/limits/bin/nakedTypes.ts [<root>] [--json]` (src/nakedTypes/). */

await printReport(
  {
    checker: "naked-types",
    measuredBy: [toolIn(new URL("../../../", import.meta.url), "oxlint")],
    readAt,
  },
  (argv) => nakedTypesRun(argv, nodePortsAt, lintBy("nakedTypes")),
);
