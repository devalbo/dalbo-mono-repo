/** From bfg-mono-repo's tooling/scripts/bin/closedSetsOnce.ts at 7ce6e0de0. */
import { spelledOnceRun } from "#src/closedSets/spelledOnce.ts";
import { exitCodeOf, workingFolderOf } from "#src/commandLine/command.ts";

/**
 * closed-sets-spelled-once, `node tooling/scripts/bin/closedSetsOnce.ts <workspace folder>`
 * (src/closedSets/spelledOnce.ts).
 */

const report = spelledOnceRun(process.argv.slice(2), workingFolderOf(process.env, process.cwd()));
console.log(report.lines.join("\n"));
process.exitCode = exitCodeOf(report.passed);
