import { sharedDalboFolderFor } from "dalbo-shared-dalbo-folder";
import { filePathSchema } from "dalbo-facts";
import { runPassingStops } from "#bin/passingStops.ts";
import { versions } from "#bin/versions.ts";
import { checkWorkersIn } from "#src/pool/settings.ts";
import { checkRun } from "#src/runs/checkRun.ts";

/** `node packages/vitest-preset/bin/checkRun.ts <name> -- <command>…` (src/runs/checkRun.ts): from the repo's root, as its scripts run it. */

const ended = await checkRun(process.argv.slice(2), {
  env: process.env,
  workspace: () => checkWorkersIn(process.cwd()).workspace,
  cwd: filePathSchema.parse(process.cwd()),
  folder: versions.folder,
  shared: sharedDalboFolderFor,
  run: runPassingStops,
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
});
process.exitCode = ended;
