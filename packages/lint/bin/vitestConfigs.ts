import { nodePortsAt } from "dalbo-limits/node-ports";
import { vitestConfigsRun } from "#src/repo/vitestConfigs.ts";

/** `node packages/lint/bin/vitestConfigs.ts [<root>]` (src/repo/vitestConfigs.ts). */

const report = vitestConfigsRun(process.argv.slice(2), nodePortsAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
