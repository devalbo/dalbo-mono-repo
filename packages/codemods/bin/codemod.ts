import { existsSync } from "node:fs";
import { join } from "node:path";
import { millisecondsOf } from "@brute-force-games/branded-types";
import { exitCodeOf, run } from "@brute-force-games/processes";
import { commandExitCode } from "#src/command.ts";
import { workingFolderOf } from "#src/paths.ts";
import { workspaceProject } from "#src/workspace.ts";

/** `pnpm --dir tooling/codemods codemod <name> [--write] [--name value]...` (src/command.ts). */

const ROOT = join(import.meta.dirname, "..", "..", "..");

process.exitCode = commandExitCode(process.argv.slice(2), {
  project: () => workspaceProject(ROOT),
  workingFolder: workingFolderOf(process.env, process.cwd()),
  say: (line) => {
    console.log(line);
  },
  refuse: (line) => {
    console.error(line);
  },
  format: (paths) => {
    const formatted = run("pnpm", ["exec", "oxfmt", ...paths.filter((path) => existsSync(path))], {
      cwd: ROOT,
      limit: millisecondsOf(60_000),
      output: { kind: "terminal" },
    });
    if (exitCodeOf(formatted) !== 0) {
      console.error("oxfmt couldn't format the files above: run pnpm format");
    }
  },
});
