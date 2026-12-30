import { spawnSync } from "node:child_process";
import { sharedDalboFolder } from "dalbo-shared-dalbo-folder";
import { runPassingStops } from "#bin/passingStops.ts";
import { checkWorkersIn } from "#src/pool/settings.ts";
import { checkRun, gitSaidSchema } from "#src/runs/checkRun.ts";

/** `node packages/vitest-preset/bin/checkRun.ts <name> -- <command>…` (src/runs/checkRun.ts): from the repo's root, as its scripts run it. */

const ended = await checkRun(process.argv.slice(2), {
  env: process.env,
  workspace: () => checkWorkersIn(process.cwd()).workspace,
  git: (...words) => {
    const { status, stdout } = spawnSync("git", ["--no-optional-locks", ...words], {
      encoding: "utf8",
    });
    return status === 0 ? gitSaidSchema.parse(stdout.replace(/\n$/u, "")) : null;
  },
  shared: sharedDalboFolder,
  run: runPassingStops,
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
});
process.exitCode = ended;
