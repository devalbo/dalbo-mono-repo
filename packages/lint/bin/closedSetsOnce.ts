/** From bfg-mono-repo's tooling/scripts/bin/closedSetsOnce.ts at 7ce6e0de0. */
import { nodePortsAt } from "dalbo-limits/node-ports";
import { spelledOnceRun } from "../src/repo/spelledOnce.ts";

/** closed-sets-spelled-once, `node packages/lint/bin/closedSetsOnce.ts [<root>]` (src/repo/spelledOnce.ts). */

const report = spelledOnceRun(process.argv.slice(2), nodePortsAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
