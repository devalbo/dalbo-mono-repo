import { existsSync, globSync, readFileSync } from "node:fs";
import type { join } from "node:path";
import { counted } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { configDefaults, type ViteUserConfig } from "vitest/config";
import { z } from "zod";
import type { CheckWorkers, PoolClaim } from "./workerPool.contract.ts";
import { workersSchema } from "./workerPool.contract.ts";

/**
 * A suite's usual time, which how many workers it asks for goes by: its test files' times summed, from the report its
 * last run left (`.check/numbers/`). Summed, and not the run's own length, so it doesn't depend on how many workers
 * that run had. From bfg-mono-repo's usualTime.ts at 7ce6e0de0; what a long suite is, and its least, are ours (slice-031h).
 */

const timeSchema = counted("a moment in Vitest's report, in milliseconds", z.number());
const filesSchema = counted("test files", z.number().int().nonnegative());

/** As much of Vitest's JSON report as a usual time reads: each test file's start and end. */
const reportSchema = z.looseObject({
  testResults: z.array(z.looseObject({ startTime: timeSchema, endTime: timeSchema })),
});

/** A suite's usual time, and how many files it has. */
export interface Usual {
  readonly ms: PoolClaim["since"];
  readonly files: Inferred<typeof filesSchema>;
}

type Files = Usual["files"];

const filesOfOne = (root: ReturnType<typeof join>, test: ViteUserConfig["test"]): Files =>
  globSync(test?.include ?? configDefaults.include, {
    cwd: root,
    exclude: test?.exclude ?? configDefaults.exclude,
  }).length;

/** How many test files `config` runs from `root`: each of its projects' too, a file in two of them counted twice, as a report has it. */
export const filesOf = (root: ReturnType<typeof join>, { test }: ViteUserConfig): Files =>
  test?.projects === undefined
    ? filesOfOne(root, test)
    : test.projects.reduce<Files>(
        (sum, project) =>
          sum +
          (typeof project === "object" && "test" in project ? filesOfOne(root, project.test) : 0),
        0,
      );

/** The usual time in the report at `path`; none where there's none, or it isn't one. */
export const usualIn = (path: ReturnType<typeof join>): Usual | undefined => {
  if (!existsSync(path)) return undefined;
  try {
    const { testResults } = reportSchema.parse(JSON.parse(readFileSync(path, "utf8")));
    const ms = testResults.reduce((sum, file) => sum + (file.endTime - file.startTime), 0);
    return testResults.length === 0 ? undefined : { ms, files: testResults.length };
  } catch {
    return undefined;
  }
};

type Workers = Inferred<typeof workersSchema>;

/** What a suite asks of a pool that gives it `most` at the most. */
export interface Asked {
  readonly want: Workers;
  /** The fewest it starts with: it waits for them, however long. None for a short suite, which never waits. */
  readonly least: Workers | undefined;
  /** How long it waits for all it wants, before its least will do: a tenth of its usual time. */
  readonly patience: PoolClaim["since"];
}

const PATIENCE_SHARE = 0.1;

/**
 * A suite that's long, by `rules`, wants all it's let have, and no more than its files; a short one its share by its
 * time. One never run counts as long (cl-rp1/529): it has no usual time to wait a tenth of, so its least will do at once.
 * So does one whose report has fewer files than it has now, as a run of one file by hand leaves: that's no usual time of the suite's.
 */
export const askedBy = (
  usual: Usual | undefined,
  files: Files,
  most: Workers,
  rules: Pick<CheckWorkers, "longFromSeconds" | "leastForLong">,
): Asked => {
  const all = Math.max(1, Math.min(most, files));
  if (usual === undefined || usual.files < files) {
    return { want: all, least: Math.min(rules.leastForLong, all), patience: 0 };
  }
  const share = Math.min(1, usual.ms / (rules.longFromSeconds * 1000));
  const want = Math.max(1, Math.min(all, Math.ceil(most * share)));
  return share < 1
    ? { want, least: undefined, patience: 0 }
    : { want, least: Math.min(rules.leastForLong, want), patience: usual.ms * PATIENCE_SHARE };
};
