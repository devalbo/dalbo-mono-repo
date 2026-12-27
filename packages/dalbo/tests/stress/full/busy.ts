import { spawn } from "node:child_process";
import { once } from "node:events";
import { availableParallelism } from "node:os";
import { join } from "node:path";

/**
 * A busy computer, for as long as a case takes (slice-033c, Design 15): a process a core, each only counting. Most of what a store's
 * hold takes on such a one it doesn't take on a quiet one.
 */

const COUNTING = join(import.meta.dirname, "counting.ts");

/** `use`, with every core counting beside it. They end with it, however it ends, and by themselves where this process is gone. */
export const whileBusy = async <T>(use: () => Promise<T>): Promise<T> => {
  const counting = Array.from({ length: availableParallelism() }, () =>
    spawn(process.execPath, [COUNTING], { stdio: "ignore" }),
  );
  try {
    await Promise.all(counting.map((one) => once(one, "spawn")));
    return await use();
  } finally {
    const ended = counting.map((one) => once(one, "close"));
    for (const one of counting) one.kill();
    await Promise.all(ended);
  }
};
