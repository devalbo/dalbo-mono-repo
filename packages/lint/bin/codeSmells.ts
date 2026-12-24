/** From bfg-mono-repo's tooling/scripts/bin/codeSmells.ts at 7ce6e0de0. */
import { exitCodeOf, workingFolderOf } from "#src/commandLine/command.ts";
import { codeSmellsRun } from "#src/ratchets/codeSmells/command.ts";
import { commandRunner } from "./spawning.ts";

/**
 * code-smells, `node tooling/scripts/bin/codeSmells.ts [--today] [<root>]`
 * (src/ratchets/codeSmells/).
 */

const report = codeSmellsRun(
  process.argv.slice(2),
  workingFolderOf(process.env, process.cwd()),
  (folder) => commandRunner(folder, process.env),
);
console.log(report.lines.join("\n"));
process.exitCode = exitCodeOf(report.passed);
