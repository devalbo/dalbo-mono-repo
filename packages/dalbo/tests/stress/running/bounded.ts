import { spawn } from "node:child_process";
import type { FilePath, RelayAddress } from "dalbo-facts";
import { BIN, envIn } from "#tests/helpers/realDalbo.ts";
import { type Ran, ranSchema } from "#tests/stress/judging/judged.contract.ts";

/** One of a stress case's commands, run on the real binary (slice-031e): past its bound, it's killed, and that's a failure. */

/** Longer than a command waits for the lock, as shipped, and its work after. */
const BOUND_MS = 60_000;

/** As it's typed in a shell: an argument with a space or a quote within quotes. */
const typedOf = (args: readonly string[]): string =>
  [
    "pnpm dalbo",
    ...args.map((arg) => (/^[\w./,:=-]+$/u.test(arg) ? arg : JSON.stringify(arg))),
  ].join(" ");

export const bounded = async (
  workspace: FilePath,
  args: readonly string[],
  relay: RelayAddress | null,
  more: Readonly<Record<string, string>> = {},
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
  let stdout = "";
  let stderr = "";
  child.stdout.on("data", (chunk: Buffer) => {
    stdout += chunk.toString();
  });
  child.stderr.on("data", (chunk: Buffer) => {
    stderr += chunk.toString();
  });
  let pastItsBound = false;
  const bound = setTimeout(() => {
    pastItsBound = true;
    child.kill("SIGKILL");
  }, BOUND_MS);
  const exit = await new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  clearTimeout(bound);
  return ranSchema.parse({ typed: typedOf(args), exit, pastItsBound, stdout, stderr });
};
