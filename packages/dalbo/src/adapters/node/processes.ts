import { spawn } from "node:child_process";
import { exitCodeSchema, type Pid, pidSchema } from "dalbo-facts";
import type { StopSignal } from "#src/adapters/facts.ts";
import { type ProcessOutput, type Processes, toolOutputSchema } from "#src/adapters/ports.ts";
import type { StartsChecks } from "#src/commands/check/checkPorts.ts";
import { exitedSchema } from "#src/commands/check/dalboCheck.contract.ts";

/** Whether a process runs: one that's there but not ours to signal (`EPERM`) runs too. */
const alive = (pid: Pid): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error instanceof Error && "code" in error && error.code === "EPERM";
  }
};

export const nodeProcesses: Processes = {
  pid: pidSchema.parse(process.pid),
  running: (pid) => Promise.resolve(alive(pid)),
  run: (tool, args, cwd, asked, given) =>
    new Promise<ProcessOutput>((resolve, reject) => {
      const input = asked ?? null;
      const env = { ...process.env, ...given };
      // stdin is a pipe only when there's input for it: a process that never reads stdin would
      // otherwise fail the write (EPIPE) when it exits first.
      const child =
        input === null
          ? spawn(tool, args, { cwd, env, stdio: ["ignore", "pipe", "pipe"] })
          : spawn(tool, args, { cwd, env, stdio: ["pipe", "pipe", "pipe"] });
      child.stdin?.end(input);
      const stdout: Buffer[] = [];
      const stderr: Buffer[] = [];
      child.stdout.on("data", (chunk: Buffer) => {
        stdout.push(chunk);
      });
      child.stderr.on("data", (chunk: Buffer) => {
        stderr.push(chunk);
      });
      child.on("error", reject);
      child.on("close", (code) => {
        resolve({
          code: exitCodeSchema.parse(code ?? 1),
          stdout: toolOutputSchema.parse(Buffer.concat(stdout).toString("utf8")),
          stderr: toolOutputSchema.parse(Buffer.concat(stderr).toString("utf8")),
        });
      });
    }),
};

/** What hears that it's to stop: the process. */
export interface Stoppable {
  readonly on: (signal: StopSignal, heard: () => void) => void;
  readonly off: (signal: StopSignal, heard: () => void) => void;
}

const onlyWaits = (): void => {};

/**
 * A repo's checks started (slice-003a4, Design 2). dalbo outlasts the program however it's stopped, so how the run ended is still kept: Ctrl-C reaches both by
 * the terminal, so dalbo only waits; a SIGTERM comes to dalbo alone, and is passed on. One that
 * couldn't be started closes as well, by a number that's no exit: it's said to be an error, and its close isn't listened for.
 */
export const startsChecksOf =
  (stoppable: Stoppable): StartsChecks =>
  (tool, args, cwd) =>
    new Promise((resolve, reject) => {
      const child = spawn(tool, args, { cwd, stdio: "inherit" });
      const passesOn = (): void => {
        child.kill("SIGTERM");
      };
      stoppable.on("SIGINT", onlyWaits);
      stoppable.on("SIGTERM", passesOn);
      const over = (): void => {
        stoppable.off("SIGINT", onlyWaits);
        stoppable.off("SIGTERM", passesOn);
      };
      child.on("error", (error) => {
        child.removeAllListeners("close");
        over();
        reject(error);
      });
      child.on("close", (code) => {
        over();
        resolve(exitedSchema.parse(code));
      });
    });
