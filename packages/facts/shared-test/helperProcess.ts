import { spawn } from "node:child_process";
import { join } from "node:path";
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

/** The script beside `folder`, in a process of its own, once it says it's ready. */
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
  await new Promise<void>((resolve, reject) => {
    child.stdout.once("data", () => {
      resolve();
    });
    child.once("error", reject);
  });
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
