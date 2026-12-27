import { folderSizesRun } from "../src/folderSizes/command.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport } from "dalbo-brands/print-report";

/** folder-sizes, `node packages/limits/bin/folderSizes.ts [<root>] [--json]` (src/folderSizes/). */

await printReport({ checker: "folder-sizes", measuredBy: [] }, (argv) =>
  folderSizesRun(argv, nodePortsAt),
);
