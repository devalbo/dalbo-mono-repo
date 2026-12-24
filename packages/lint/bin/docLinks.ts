/** From bfg-mono-repo's tooling/scripts/bin/docLinks.ts at 7ce6e0de0. */
import { millisecondsOf } from "@brute-force-games/branded-types";
import { exitCodeOf, run } from "@brute-force-games/processes";
import { commandFolders } from "#src/commandLine/command.ts";
import { linkinatorArguments, markdownFiles } from "#src/docs/docLinks.ts";
import { commandRunner } from "./spawning.ts";

/** `pnpm docs:links` (src/docs/docLinks.ts). */

const { repoRoot } = commandFolders(process.env, import.meta.dirname);
const markdown = markdownFiles(commandRunner(repoRoot, process.env));
if (markdown.kind === "unlisted") {
  console.log(`docs:links ✗ git couldn't list the files: ${markdown.git.stderr.trim()}`);
  process.exitCode = 1;
} else {
  const linked = run("linkinator", linkinatorArguments(markdown.files), {
    cwd: repoRoot,
    limit: millisecondsOf(10 * 60_000),
    output: { kind: "terminal" },
  });
  process.exitCode = exitCodeOf(linked);
}
