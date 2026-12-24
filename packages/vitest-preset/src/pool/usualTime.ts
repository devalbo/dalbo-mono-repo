import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { counted, nonEmptyFreeText } from "@brute-force-games/brands";
import type { Inferred } from "@brute-force-games/brands";
import type { ViteUserConfig } from "vitest/config";
import { z } from "zod";

/**
 * A suite's usual time, which its claim on a `--quick`'s free workers is in proportion to (roadmap
 * slice-256d; the user, 2026-11-25: "Claim by usual time (Recommended)"): its test files' times
 * summed, from the report its last run left (`.check/numbers/`), so a long suite (the misbehaving
 * host's, eight minutes on one worker) takes most of what's free, and a short one a single worker.
 * Summed, not the run's wall time, so it doesn't depend on how many workers that run had. A suite
 * with no report yet takes half of what's free (slice-256c).
 */

const timeSchema = counted("a moment in Vitest's report, in milliseconds", z.number());

/** The tests a suite runs that take every free worker: two minutes of them or more. */
const FULL_SHARE_MS = timeSchema.parse(120_000);

/** As much of Vitest's JSON report as a usual time reads: each test file's start and end. */
const reportSchema = z.looseObject({
  testResults: z.array(z.looseObject({ startTime: timeSchema, endTime: timeSchema })),
});

/** A suite's usual time: its test files' times summed, and how many files it has. */
interface Usual {
  readonly ms: Inferred<typeof timeSchema>;
  readonly files: Inferred<typeof timeSchema>;
}

/** As much of a config as says where its run's report goes. */
const configReportSchema = z.looseObject({
  root: nonEmptyFreeText("a package's folder"),
  test: z.looseObject({
    outputFile: z.looseObject({ json: nonEmptyFreeText("where a run's JSON report goes") }),
  }),
});

/** The report a run of `config` leaves, where it says; none where it names none. */
const reportOf = (config: ViteUserConfig): ReturnType<typeof join> | undefined => {
  const read = configReportSchema.safeParse(config);
  return read.success ? join(read.data.root, read.data.test.outputFile.json) : undefined;
};

/** The usual time in the report at `path`, if there's one to read. */
const usualIn = (path: ReturnType<typeof reportOf>): Usual | undefined => {
  if (path === undefined || !existsSync(path)) {
    return undefined;
  }
  const read = reportSchema.safeParse(JSON.parse(readFileSync(path, "utf8")));
  if (!read.success) {
    return undefined;
  }
  const { testResults } = read.data;
  const ms = testResults.reduce((sum, file) => sum + (file.endTime - file.startTime), 0);
  return { ms, files: testResults.length };
};

/**
 * How many of `free` slots a run with `usual` time wants: in proportion to its time, all of them
 * from FULL_SHARE_MS, never more than its files, at least one; half, with no usual time yet.
 */
const wantOf = (free: Usual["files"], usual: Usual | undefined): Usual["files"] => {
  if (usual === undefined) {
    return Math.ceil(free / 2);
  }
  const share = Math.min(1, usual.ms / FULL_SHARE_MS);
  return Math.max(1, Math.min(free, usual.files, Math.ceil(free * share)));
};

export type { Usual };
export { FULL_SHARE_MS, reportOf, usualIn, wantOf };
