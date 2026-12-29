import { readFileSync } from "node:fs";
import { join } from "node:path";
import { performance } from "node:perf_hooks";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { tempFolder } from "dalbo-vitest-preset";
import { vi } from "vitest";
import type { z } from "zod";
import { tellsItsTimes } from "#src/adapters/timings/ownTimes.ts";
import type { momentSchema } from "#src/recording/trouble/trouble.contract.ts";
import {
  type CommandTimes,
  commandTimesSchema,
} from "#src/recording/usage/commandTimes.contract.ts";

/** This process run as a command that tells its own times (slice-031i), by a clock that's given. */

export type Ms = z.input<typeof momentSchema>;

export const freshFile = (): FilePath =>
  filePathSchema.parse(join(tempFolder("dalbo-own-times-"), "times.jsonl"));

/** Puts the steps' clock at a moment. */
type At = (ms: Ms) => void;

/** This process as a command that began at 1000 by the steps' clock. */
interface Begun {
  readonly at: At;
  /** Ends it at 1100. Gives how many things it had left to be done at its end. */
  readonly ends: () => ReturnType<typeof process.listenerCount>;
}

export const begun = (vars: Readonly<NodeJS.ProcessEnv>): Begun => {
  const clock = vi.spyOn(performance, "now").mockReturnValue(1000);
  const wall = vi.spyOn(Date, "now").mockReturnValue(1_798_443_001_000);
  const exits = vi.spyOn(process, "once").mockReturnValue(process);
  tellsItsTimes(vars);
  return {
    at: (ms) => {
      clock.mockReturnValue(ms);
    },
    ends: () => {
      clock.mockReturnValue(1100);
      wall.mockReturnValue(1_798_443_001_100);
      for (const [, end] of exits.mock.calls) end();
      return exits.mock.calls.length;
    },
  };
};

/** One that does `did`, and ends. */
export const ranFor100 = (
  vars: Readonly<NodeJS.ProcessEnv>,
  did: (at: At) => void,
): ReturnType<Begun["ends"]> => {
  const { at, ends } = begun(vars);
  did(at);
  return ends();
};

/** What a test's command is given to tell its times. */
export const inTest = (file: FilePath): Readonly<NodeJS.ProcessEnv> => ({
  TEST_DALBO_STORE_DIR: "/store",
  TEST_DALBO_TIMES_FILE: file,
});

export const linesOf = (file: FilePath): readonly CommandTimes[] =>
  readFileSync(file, "utf8")
    .trimEnd()
    .split("\n")
    .map((line) => commandTimesSchema.parse(JSON.parse(line)));
