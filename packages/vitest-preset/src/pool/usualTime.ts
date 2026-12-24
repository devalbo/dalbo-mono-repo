import { globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { counted } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { configDefaults, type ViteUserConfig } from "vitest/config";
import { z } from "zod";
import { type TestKind, testReportOf } from "../reports.ts";
import type { CheckWorkers, PoolClaim } from "./workerPool.contract.ts";
import { poolClaimSchema, type workersSchema } from "./workerPool.contract.ts";

/**
 * A suite's usual time, which how many workers it asks for goes by: its test files' times summed, from the report of its
 * last whole run, and kept beside it, as a run of a part writes over the report (`.check/numbers/`). Summed, and not the
 * run's own length, so it doesn't depend on how many workers that run had. From bfg-mono-repo's usualTime.ts at 7ce6e0de0; what a long suite is, and its least, are ours (slice-031h).
 */

const timeSchema = counted("a moment in Vitest's report, in milliseconds", z.number());
const filesSchema = counted("test files", z.number().int().nonnegative());

/** As much of Vitest's JSON report as a usual time reads: when its run started, whether it passed, and each test file's start and end. */
const reportSchema = z.looseObject({
  startTime: timeSchema,
  success: z.boolean(),
  testResults: z.array(z.looseObject({ startTime: timeSchema, endTime: timeSchema })),
});

type Files = Inferred<typeof filesSchema>;
type Ms = PoolClaim["since"];
type Folder = ReturnType<typeof join>;

const usualSchema = z.strictObject({ usualMs: poolClaimSchema.shape.since });
const usualFileOf = (root: Folder, kind: TestKind) =>
  join(root, `.check/numbers/${kind}-usual.json`);

const filesOfOne = (root: Folder, test: ViteUserConfig["test"]): Files =>
  globSync(test?.include ?? configDefaults.include, {
    cwd: root,
    exclude: test?.exclude ?? configDefaults.exclude,
  }).length;

/** How many test files `config` runs from `root`: each of its projects' too, a file in two of them counted twice, as a report has it. */
export const filesOf = (root: Folder, { test }: ViteUserConfig): Files =>
  test?.projects === undefined
    ? filesOfOne(root, test)
    : test.projects.reduce<Files>(
        (sum, project) =>
          sum +
          (typeof project === "object" && "test" in project ? filesOfOne(root, project.test) : 0),
        0,
      );

/** The usual time kept for `kind`; none where none is kept, or it can't be read. */
export const usualOf = (root: Folder, kind: TestKind): Ms | undefined => {
  try {
    return usualSchema.parse(JSON.parse(readFileSync(usualFileOf(root, kind), "utf8"))).usualMs;
  } catch {
    return undefined;
  }
};

/**
 * A whole run's usual time kept, from the report it left. None from one that failed, which may have ended at once, as by an
 * import that's broken (cl-rp1/556), nor from a report older than `since`, as a run that was stopped leaves.
 */
export const keepUsual = (root: Folder, kind: TestKind, since: Ms): void => {
  const report = readFileSync(join(root, testReportOf(kind)), "utf8");
  const { startTime, success, testResults } = reportSchema.parse(JSON.parse(report));
  if (!success || startTime < since || testResults.length === 0) return;
  const usualMs = testResults.reduce((sum, file) => sum + (file.endTime - file.startTime), 0);
  writeFileSync(usualFileOf(root, kind), JSON.stringify({ usualMs }));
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
 */
export const askedBy = (
  usual: Ms | undefined,
  files: Files,
  most: Workers,
  rules: Pick<CheckWorkers, "longFromSeconds" | "leastForLong">,
): Asked => {
  const all = Math.max(1, Math.min(most, files));
  if (usual === undefined) {
    return { want: all, least: Math.min(rules.leastForLong, all), patience: 0 };
  }
  const share = Math.min(1, usual / (rules.longFromSeconds * 1000));
  const want = Math.max(1, Math.min(all, Math.ceil(most * share)));
  return share < 1
    ? { want, least: undefined, patience: 0 }
    : { want, least: Math.min(rules.leastForLong, want), patience: usual * PATIENCE_SHARE };
};

/** What a run of part of a suite asks: a long suite's least, or its files where they're fewer, and it never waits. */
export const partAsks = (
  files: Files,
  most: Workers,
  least: CheckWorkers["leastForLong"],
): Asked => ({
  want: Math.max(1, Math.min(most, files, least)),
  least: undefined,
  patience: 0,
});
