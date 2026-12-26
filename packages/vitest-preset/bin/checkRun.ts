import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { constants } from "node:os";
import { sharedDalboFolder } from "dalbo-shared-dalbo-folder";
import { checkWorkersIn } from "#src/pool/settings.ts";
import { checkRun, exitOf, gitSaidSchema } from "#src/runs/checkRun.ts";

/** `node packages/vitest-preset/bin/checkRun.ts <name> -- <command>…` (src/runs/checkRun.ts): from the repo's root, as its scripts run it. */

/** A Ctrl-C reaches the command itself, in the same terminal: this one waits for it to end, so the run's row says how it did. */
const wait = () => {};

process.exitCode = await checkRun(process.argv.slice(2), {
  env: process.env,
  workspace: () => checkWorkersIn(process.cwd()).workspace,
  git: (...words) => {
    const { status, stdout } = spawnSync("git", ["--no-optional-locks", ...words], {
      encoding: "utf8",
    });
    return status === 0 ? gitSaidSchema.parse(stdout.replace(/\n$/u, "")) : null;
  },
  shared: sharedDalboFolder,
  run: async ([program, ...words], env) => {
    const child = spawn(program, words, { env, stdio: "inherit" });
    const pass = () => void child.kill("SIGTERM");
    process.on("SIGINT", wait).on("SIGTERM", pass);
    await once(child, "close");
    process.off("SIGINT", wait).off("SIGTERM", pass);
    const { exitCode, signalCode } = child;
    return exitOf(
      signalCode === null
        ? { code: exitCode ?? 1, signal: null }
        : { code: null, signal: constants.signals[signalCode] },
    );
  },
  say: (line) => {
    process.stderr.write(`${line}\n`);
  },
});
