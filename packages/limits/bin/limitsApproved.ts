import { limitsApprovedRun } from "../src/limitsApproved/command.ts";
import { nodePortsAt } from "./nodePorts.ts";

/** limits-approved, `node packages/limits/bin/limitsApproved.ts [<root>]` (src/limitsApproved/). */

const report = limitsApprovedRun(process.argv.slice(2), nodePortsAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
