import { spawn } from "node:child_process";
import {
  durationMsSchema,
  exitCodeSchema,
  type FilePath,
  type FileText,
  fileTextSchema,
  type RelayAddress,
} from "dalbo-facts";
import type { ToolArg } from "#src/adapters/ports.ts";
import { BIN, envIn } from "#tests/helpers/realDalbo.ts";
import { type Ran, ranSchema } from "#tests/stress/judging/judged.contract.ts";

/** One of a stress case's commands, run on the real binary (slice-031e): past its bound, it's killed, and that's a failure. */

/** Longer than a command waits for the lock, as shipped, and its work after. */
const BOUND_MS = durationMsSchema.parse(60_000);

/** As it's typed in a shell: an argument with a space or a quote within quotes. */
const typedOf = (args: readonly ToolArg[]): Ran["typed"] =>
  ranSchema.shape.typed.parse(
    [
      "pnpm dalbo",
      ...args.map((arg) => (/^[\w./,:=-]+$/u.test(arg) ? arg : JSON.stringify(arg))),
    ].join(" "),
  );

export const bounded = async (
  workspace: FilePath,
  args: readonly ToolArg[],
  relay: RelayAddress | null,
  more: Parameters<typeof envIn>[1],
): Promise<Ran> => {
  // The relay is named apart from what's typed: left out, dalbo would ask for the machine's own. Null for a command that takes none.
  const child = spawn(
    process.execPath,
    [BIN, ...args, ...(relay === null ? [] : ["--relay", relay])],
    {
      cwd: workspace,
      env: envIn(workspace, more),
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  const stdout: FileText[] = [];
  const stderr: FileText[] = [];
  child.stdout.on("data", (chunk: Buffer) => {
    stdout.push(fileTextSchema.parse(chunk.toString()));
  });
  child.stderr.on("data", (chunk: Buffer) => {
    stderr.push(fileTextSchema.parse(chunk.toString()));
  });
  const bound = new AbortController();
  const timer = setTimeout(() => {
    bound.abort();
    child.kill("SIGKILL");
  }, BOUND_MS);
  const exit = await new Promise<Ran["exit"]>((resolve) => {
    child.on("close", (code) => {
      resolve(exitCodeSchema.nullable().parse(code));
    });
  });
  clearTimeout(timer);
  return ranSchema.parse({
    typed: typedOf(args),
    exit,
    pastItsBound: bound.signal.aborted,
    stdout: stdout.join(""),
    stderr: stderr.join(""),
  });
};
