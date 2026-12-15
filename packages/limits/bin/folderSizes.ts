import { folderSizesRun } from "../src/folderSizes/command.ts";
import { nodePortsAt } from "./nodePorts.ts";

/** folder-sizes, `node packages/limits/bin/folderSizes.ts [<root>]` (src/folderSizes/). */

const report = folderSizesRun(process.argv.slice(2), nodePortsAt);
for (const line of report.lines) process.stdout.write(`${line}\n`);
process.exitCode = report.passed ? 0 : 1;
