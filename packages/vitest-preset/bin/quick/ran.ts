import { spawn } from "node:child_process";

/** A program run to its end, what it wrote kept: `status` is null where it couldn't be started, or a signal ended it. */
export const ran = (
  cwd: string,
  command: string,
  args: readonly string[],
  env: Readonly<Record<string, string>> = {},
): Promise<{ readonly status: number | null; readonly stdout: string; readonly stderr: string }> =>
  new Promise((resolve) => {
    const child = spawn(command, args, { cwd, env: { ...process.env, NO_COLOR: "1", ...env } });
    const wrote = { stdout: "", stderr: "" };
    child.stdout.setEncoding("utf8").on("data", (text: string) => {
      wrote.stdout += text;
    });
    child.stderr.setEncoding("utf8").on("data", (text: string) => {
      wrote.stderr += text;
    });
    child.on("error", (error) => {
      resolve({ status: null, ...wrote, stderr: error.message });
    });
    child.on("close", (status) => {
      resolve({ status, ...wrote });
    });
  });
