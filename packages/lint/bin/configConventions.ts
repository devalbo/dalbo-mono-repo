// Copied from bfg-mono-repo, tooling/scripts/bin/configConventions.ts, at 7ce6e0de020e62c8178cee8010aaeb97934e9b3f.
import { exitCodeOf, workingFolderOf } from "#src/commandLine/command.ts";
import { configConventionsRun } from "#src/packages/conventionCommand.ts";

/**
 * config-by-convention, `node tooling/scripts/bin/configConventions.ts [<root>]`
 * (src/packages/convention*.ts; roadmap slice-254, piece E).
 */

const report = configConventionsRun(
  process.argv.slice(2),
  workingFolderOf(process.env, process.cwd()),
);
console.log(report.lines.join("\n"));
process.exitCode = exitCodeOf(report.passed);
