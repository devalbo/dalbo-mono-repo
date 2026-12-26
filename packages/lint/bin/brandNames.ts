import { nodePortsAt } from "dalbo-limits/node-ports";
import { brandNamesRun } from "#src/repo/brandNamesRun.ts";

/** brand-names, `node packages/lint/bin/brandNames.ts [<root>]` (src/repo/brandNamesRun.ts). */

const report = brandNamesRun(process.argv.slice(2), nodePortsAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
