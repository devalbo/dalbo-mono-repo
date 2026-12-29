import { spawn } from "node:child_process";
import { setImmediate as turned, setTimeout as after } from "node:timers/promises";
import type { Inferred } from "dalbo-brands";
import type { moonWordSchema } from "#src/daily/checkList.contract.ts";

/**
 * moon as a group of its own, and a stop that goes to all of it (slice-047a, Design 11). What's on the PATH as `moon` is a small program
 * that starts the real one and dies by itself, so a stop sent to it alone left moon and its suites running (tried, 2026-12-26). A
 * group of its own hears no Ctrl-C from the terminal, so that's passed on too, and a terminal that's closed.
 */

/** How often it looks whether the group is gone, once its first program is. */
const LOOKS_EACH_MS: Parameters<typeof after>[0] = 50;
const STOPS: readonly NodeJS.Signals[] = ["SIGINT", "SIGTERM", "SIGHUP"];
type Child = ReturnType<typeof spawn>;

/** To every program of the group; false where none is left. */
const toAll = ({ pid }: Pick<Child, "pid">, signal: NodeJS.Signals | 0) => {
  if (pid === undefined) return false;
  try {
    return process.kill(-pid, signal);
  } catch {
    return false;
  }
};
/** moon's exit, once it has closed; null where a signal ended it. */
const closed = (moon: Child): Promise<Child["exitCode"]> =>
  new Promise((resolve, reject) => {
    moon.on("close", resolve).on("error", reject);
  });

interface MoonGroup {
  readonly stopped: () => boolean;
  /** When the first stop was heard; null where none was. */
  readonly stoppedAt: () => ReturnType<typeof Date.now> | null;
  /**
   * And by one that has come and isn't heard yet: Node hears a signal as its loop goes round, and nothing between two stages lets it. The
   * first turn may end the round it's in; by the second, a whole one has gone by.
   */
  readonly stoppedByNow: () => Promise<boolean>;
  /** Run to its end, and past it where it was told to stop, till all of the group is gone. Null where a signal ended it. */
  readonly run: (words: readonly Inferred<typeof moonWordSchema>[]) => ReturnType<typeof closed>;
}
/** One at a time, for the whole of a command: a stop heard between two is as good as one heard in them. */
export const moonGroup = (env: NodeJS.ProcessEnv): MoonGroup => {
  const stops: ReturnType<typeof Date.now>[] = [];
  const running = new Set<Child>();
  for (const signal of STOPS)
    process.on(signal, () => {
      stops.push(Date.now());
      for (const moon of running) toAll(moon, signal);
    });
  const stopped = () => stops.length > 0;
  return {
    stopped,
    stoppedAt: () => stops[0] ?? null,
    stoppedByNow: async () => {
      await turned();
      await turned();
      return stopped();
    },
    run: async (words) => {
      const moon = spawn("moon", words, { env, stdio: "inherit", detached: true });
      running.add(moon);
      const code = await closed(moon);
      while (stopped() && toAll(moon, 0)) await after(LOOKS_EACH_MS);
      running.delete(moon);
      return code;
    },
  };
};
