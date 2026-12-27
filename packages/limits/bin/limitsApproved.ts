import { limitsApprovedRun } from "../src/limitsApproved/command.ts";
import { nodePortsAt } from "./nodePorts.ts";
import { printReport } from "dalbo-brands/print-report";

/** limits-approved, `node packages/limits/bin/limitsApproved.ts [<root>] [--json]` (src/limitsApproved/). */

await printReport({ checker: "limits-approved", measuredBy: [] }, (argv) =>
  limitsApprovedRun(argv, nodePortsAt),
);
