import { spawn } from "node:child_process";
import { exitCodeSchema, type Pid, pidSchema } from "dalbo-facts";
import { type ProcessOutput, type Processes, toolOutputSchema } from "#src/adapters/ports.ts";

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
  run: (tool, args, cwd, input = null, given = {}) =>
    new Promise<ProcessOutput>((resolve, reject) => {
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
