import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Timings taken inside a test as it runs (slice-022a, Designs 1 and 4; item 118): each step's name and
 * its milliseconds, kept for the trend and never asserted on. A file per test file, beside the run's
 * reports, so test files run together never write the same file.
 */

/** A step's name, as a test gives it: `spawn`, `facts migrate`, `kill at the aside`. */
export const stepNameSchema = defaultBranded("StepName", z.string().min(1).max(200)).schema();
export type StepName = Inferred<typeof stepNameSchema>;

/** One step and how long it took, in milliseconds. */
export interface Timing {
  readonly step: StepName;
  readonly ms: number;
}

/** A test file's timings, as kept. */
export const timingsSchema = z.strictObject({
  file: defaultBranded("TimedFile", z.string().min(1).max(500)).schema(),
  steps: z.array(z.strictObject({ step: stepNameSchema, ms: z.number().nonnegative() })),
});
export type Timings = Inferred<typeof timingsSchema>;

/** The folder the timings are kept in, from the package's folder: beside the reports. */
export const TIMINGS_FOLDER = ".check/numbers/timings";

/** Where a test file's timings are kept, by its file's name, from the package's folder. */
export const timingsFileOf = (testFile: string): string =>
  join(TIMINGS_FOLDER, `${basename(testFile)}.json`);

/** Times each step it's given, keeping them in order; the clock is given, so a test can hold it. */
export interface Stopwatch {
  readonly step: <T>(name: string, run: () => Promise<T>) => Promise<T>;
  readonly kept: () => readonly Timing[];
}

export const stopwatch = (now: () => number = () => performance.now()): Stopwatch => {
  const timings: Timing[] = [];
  return {
    step: async (name, run) => {
      const started = now();
      try {
        return await run();
      } finally {
        timings.push({ step: stepNameSchema.parse(name), ms: Math.max(0, now() - started) });
      }
    },
    kept: () => [...timings],
  };
};

/** Writes a test file's timings to its own file under `root`; a step that threw is kept too. */
export const keepTimings = (root: string, testFile: string, timings: readonly Timing[]): string => {
  const kept: Timings = timingsSchema.parse({ file: basename(testFile), steps: timings });
  const file = join(root, timingsFileOf(testFile));
  mkdirSync(join(root, TIMINGS_FOLDER), { recursive: true });
  writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`);
  return file;
};
