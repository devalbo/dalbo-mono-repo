import { availableParallelism } from "node:os";
import { startedIn } from "dalbo-facts/shared-test";

/**
 * A busy computer, for as long as a case takes (slice-033c, Design 15): a process a core, each only counting. Most of what a store's
 * hold takes on such a one it doesn't take on a quiet one.
 */

/** `body`, with every core counting beside it. They end with it, however it ends, and by themselves where this process is gone. */
export const whileBusy = async <T>(body: () => Promise<T>): Promise<T> => {
  const counting = await Promise.all(
    Array.from({ length: availableParallelism() }, () =>
      startedIn(import.meta.dirname, "counting.ts", []),
    ),
  );
  try {
    return await body();
  } finally {
    await Promise.all(counting.map((one) => one.kill()));
  }
};
