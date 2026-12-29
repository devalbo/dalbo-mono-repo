import { spawn } from "node:child_process";
import { once } from "node:events";
import { constants } from "node:os";
import { exitOf, type RunExit, type RunWord } from "#src/runs/checkRun.ts";

/** A program run to its end in this terminal, what it's told to stop by passed on (slice-031h2, Design 1). */

/** A Ctrl-C reaches the program itself, in the same terminal: this one waits for it to end, so what's said of it is how it did. */
const wait = () => {};

export const runPassingStops = async (
  [program, ...words]: readonly [RunWord, ...(readonly RunWord[])],
  env: Readonly<NodeJS.ProcessEnv>,
): Promise<RunExit> => {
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
};
