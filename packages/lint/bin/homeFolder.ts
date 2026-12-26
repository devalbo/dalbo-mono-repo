import { nodePortsAt } from "dalbo-limits/node-ports";
import { homeFolderRun } from "#src/repo/homeFolder.ts";

/** `node packages/lint/bin/homeFolder.ts [<root>]` (src/repo/homeFolder.ts). */

const report = homeFolderRun(process.argv.slice(2), nodePortsAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
