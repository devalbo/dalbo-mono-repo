import { spawn } from "node:child_process";
import { setTimeout as after } from "node:timers/promises";
import { z } from "zod";
import { moonWordSchema } from "#src/daily/checkList.contract.ts";
import { checkCommandSchema } from "#src/daily/checkWords.contract.ts";
import { moonStartOf } from "#src/runs/moonStart.ts";

/**
 * `pnpm check` and `pnpm check:all`, as `check.ts check` and `check.ts check:all` (slice-047a, Design 2): moon runs what the list of
 * the checks says, and what's typed after goes on to it.
 *
 * **moon is a group of its own, and a stop goes to all of it** (Design 11). What's on the PATH as `moon` is a small program that
 * starts the real one and dies by itself, so a stop sent to it alone left moon and its suites running (tried, 2026-12-26). A
 * group of its own hears no Ctrl-C from the terminal, so that's passed on too, and a terminal that's closed.
 */

const NOT_STARTED = 2;
/** How often it looks whether the group is gone, once its first program is. */
const LOOKS_EACH_MS = 50;
const STOPS: readonly NodeJS.Signals[] = ["SIGINT", "SIGTERM", "SIGHUP"];
const typedSchema = z.tuple([checkCommandSchema.extract(["check", "check:all"])], moonWordSchema);

const [command, ...typed] = typedSchema.parse(process.argv.slice(2));
const start = moonStartOf(command, typed);
if (start.is === "refused") {
  process.stderr.write(`${start.why}\n`);
  process.exitCode = NOT_STARTED;
} else {
  const env =
    start.testRun === null ? process.env : { ...process.env, DALBO_TEST_RUN: start.testRun };
  const moon = spawn("moon", start.words, { env, stdio: "inherit", detached: true });
  const stops: NodeJS.Signals[] = [];
  /** To every program of the group; false where none is left. */
  const toAll = (signal: NodeJS.Signals | 0) => {
    if (moon.pid === undefined) return false;
    try {
      return process.kill(-moon.pid, signal);
    } catch {
      return false;
    }
  };
  for (const signal of STOPS)
    process.on(signal, () => {
      stops.push(signal);
      toAll(signal);
    });
  const code = await new Promise<typeof moon.exitCode>((resolve, reject) => {
    moon.on("close", resolve).on("error", reject);
  });
  while (stops.length > 0 && toAll(0)) await after(LOOKS_EACH_MS);
  // Null where a signal ended it; and one that was stopped hasn't passed, whatever moon says.
  process.exitCode = stops.length > 0 ? Math.max(code ?? 1, 1) : (code ?? 1);
}
