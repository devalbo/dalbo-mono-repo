import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { counted, defaultBranded, type Inferred } from "dalbo-brands";
import { z } from "zod";

/**
 * Timings taken inside a test as it runs (slice-022a, Designs 1 and 4; item 118): each step's name and
 * its milliseconds, kept for the trend and never asserted on. A file per test file, beside the run's
 * reports, so test files run together never write the same file.
 */

/** A step's name, as a test gives it: `spawn`, `facts migrate`, `kill at the aside`. */
export const stepNameSchema = defaultBranded("StepName", z.string().min(1).max(200)).schema();
export type StepName = Inferred<typeof stepNameSchema>;

const millisecondsSchema = counted("how long, or a clock's reading, in milliseconds", z.number());
type Milliseconds = Inferred<typeof millisecondsSchema>;

/** One step and how long it took, in milliseconds. */
export interface Timing {
  readonly step: StepName;
  readonly ms: Milliseconds;
}

/** A test file's timings, as kept. */
export const timingsSchema = z.strictObject({
  file: defaultBranded("TimedFile", z.string().min(1).max(500)).schema(),
  steps: z.array(z.strictObject({ step: stepNameSchema, ms: millisecondsSchema.nonnegative() })),
});
export type Timings = Inferred<typeof timingsSchema>;

/** A folder or a file, as a test gives it, and as it's kept. */
const pathSchema = defaultBranded("TimingsPath", z.string()).schema();
type GivenPath = z.input<typeof pathSchema>;
type TimingsPath = Inferred<typeof pathSchema>;

/** The folder the timings are kept in, from the package's folder: beside the reports. */
export const TIMINGS_FOLDER = ".check/numbers/timings";

/** Where a test file's timings are kept, by its file's name, from the package's folder. */
export const timingsFileOf = (testFile: GivenPath): TimingsPath =>
  pathSchema.parse(join(TIMINGS_FOLDER, `${basename(testFile)}.json`));

/** Times each step it's given, keeping them in order; the clock is given, so a test can hold it. */
export interface Stopwatch {
  readonly step: <T>(name: z.input<typeof stepNameSchema>, run: () => Promise<T>) => Promise<T>;
  readonly kept: () => readonly Timing[];
}

export const stopwatch = (now: () => Milliseconds = () => performance.now()): Stopwatch => {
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
export const keepTimings = (
  root: GivenPath,
  testFile: GivenPath,
  timings: readonly Timing[],
): TimingsPath => {
  const kept: Timings = timingsSchema.parse({ file: basename(testFile), steps: timings });
  const file = pathSchema.parse(join(root, timingsFileOf(testFile)));
  mkdirSync(join(root, TIMINGS_FOLDER), { recursive: true });
  writeFileSync(file, `${JSON.stringify(kept, null, 2)}\n`);
  return file;
};
