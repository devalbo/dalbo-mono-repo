import { folderSizesRun } from "../src/folderSizes/command.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport } from "./printReport.ts";

/** folder-sizes, `node packages/limits/bin/folderSizes.ts [<root>] [--json]` (src/folderSizes/). */

await printReport({ checker: "folder-sizes", measuredBy: [] }, (argv) =>
  folderSizesRun(argv, nodePortsAt),
);
