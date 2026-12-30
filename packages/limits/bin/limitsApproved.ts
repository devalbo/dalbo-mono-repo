import { limitsApprovedRun } from "#src/limitsApproved/command.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport } from "dalbo-brands/print-report";
import { readAt } from "./versions.ts";

/** limits-approved, `node packages/limits/bin/limitsApproved.ts [<root>] [--json]` (src/limitsApproved/). */

await printReport({ checker: "limits-approved", measuredBy: [], readAt }, (argv) =>
  limitsApprovedRun(argv, nodePortsAt),
);
