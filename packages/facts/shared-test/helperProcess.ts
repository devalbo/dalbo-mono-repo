import { type ChildProcessByStdio, spawn } from "node:child_process";
import { join } from "node:path";
import type { Readable, Writable } from "node:stream";
import type { z } from "zod";
import type { filePathSchema } from "#src/basics/paths.ts";

/** A helper script run as a process of its own (slice-031b: whichever store it's for). */

/** A helper process, started and said ready; `release` closes its stdin, `kill` kills it. */
export interface Helper {
  readonly release: () => Promise<void>;
  readonly kill: () => Promise<void>;
}

/** A path, or a word for a script, as a test gives it. */
type Given = z.input<typeof filePathSchema>;

type Started = ChildProcessByStdio<Writable, Readable, null>;

/** Till `child` says anything, which is that it's ready; refused where it ends before that, `script` named. */
const saidReady = (child: Started, script: Given): Promise<void> =>
  new Promise<void>((resolve, reject) => {
    child.stdout.once("data", () => {
      resolve();
    });
    child.once("error", reject);
    child.once("close", (code) => {
      reject(new Error(`${script} ended before it was ready, with ${String(code)}`));
    });
  });

/** The script beside `folder`, in a process of its own, once it says it's ready; refused at once if it ends before that. */
export const startedIn = async (
  folder: Given,
  script: Given,
  args: readonly Given[],
): Promise<Helper> => {
  const child = spawn(process.execPath, [join(folder, script), ...args], {
    stdio: ["pipe", "pipe", "inherit"],
  });
  const exited = new Promise<void>((resolve) => {
    child.once("exit", () => {
      resolve();
    });
  });
  await saidReady(child, script);
  return {
    release: async () => {
      child.stdin.end();
      await exited;
    },
    kill: async () => {
      child.kill("SIGKILL");
      await exited;
    },
  };
};
