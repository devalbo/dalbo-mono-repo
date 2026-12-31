import type { Inferred } from "dalbo-brands";
import { counted } from "dalbo-brands";
import type { RunnerTestCase } from "vitest";
import { z } from "zod";

/**
 * A test that starts a program has a minute at least (slice-031h, Design 9): on a crowded machine a program alone can take
 * most of the 15 seconds a test has otherwise. It's held as a test starts one, by the limit Vitest has for that test, so
 * however it was given, and whoever starts the program for it: one with less is refused, named, before the program starts.
 */

const limitSchema = counted("a test's time limit, in milliseconds", z.number().nonnegative());
export const PROGRAM_LIMIT_MS: Inferred<typeof limitSchema> = 60_000;

/** A running test, as far as this looks: 0 is no limit at all. */
export interface Running extends Pick<RunnerTestCase, "fullTestName"> {
  readonly timeout: Inferred<typeof limitSchema>;
}

/** The most a test, or a hook by its config, may be let have: a suite's two minutes with nothing done (slice-031h2, Design 12). */
export const LONGEST_LIMIT_MS: Inferred<typeof limitSchema> = 120_000;

/** Refuses a test let have longer. One with no limit, 0, is held by its suite's progress alone, so it has to tell of its pieces. */
export const refuseOver = ({ fullTestName, timeout }: Running): void => {
  if (timeout > LONGEST_LIMIT_MS)
    throw new Error(
      `"${fullTestName}" has a limit of ${timeout} ms, and the most is ${LONGEST_LIMIT_MS}: cut it into smaller tests, or make it quicker (slice-031h2)`,
    );
};

/** Each way `node:child_process` starts a program. */
const startsSchema = z.enum([
  "exec",
  "execFile",
  "execFileSync",
  "execSync",
  "fork",
  "spawn",
  "spawnSync",
]);
export const STARTS: readonly Inferred<typeof startsSchema>[] = startsSchema.options;

/** `start`, refused inside a test whose limit is too low. Outside a test, as in a hook or a file's top, it's as it was. */
export const heldToLimit = <Start extends (...given: never) => Started, Started>(
  start: Start & ((...given: never) => Started),
  running: () => Running | undefined,
): Start =>
  new Proxy(start, {
    apply: (target, self, given: never): Started => {
      const test = running();
      if (test !== undefined && test.timeout > 0 && test.timeout < PROGRAM_LIMIT_MS)
        throw new Error(
          `"${test.fullTestName}" starts a program, so it needs a limit of ${PROGRAM_LIMIT_MS} ms or more, and has ${test.timeout} (slice-031h)`,
        );
      return Reflect.apply(target, self, given);
    },
  });
