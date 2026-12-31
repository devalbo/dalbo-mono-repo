import { globSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { counted, freeText, type Inferred } from "dalbo-brands";
import { configDefaults, type ViteUserConfig } from "vitest/config";
import { z } from "zod";
import { type TestReport, testReportOf } from "#src/reports.ts";
import type { Workers } from "dalbo-shared-dalbo-folder";
import type { CheckWorkers } from "./workerPool.contract.ts";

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
const msSchema = counted("milliseconds, or a moment in them", z.number().nonnegative());
type Ms = Inferred<typeof msSchema>;
type Folder = ReturnType<typeof join>;

const usualSchema = z.strictObject({ usualMs: msSchema });
const usualFileOf = (root: Folder, kind: TestReport) =>
  join(root, `.check/numbers/${kind}-usual.json`);

const globsSchema = z.array(freeText("a glob of test files")).readonly().optional();
/** As much of a project written out in a config as says its files; one named by its folder, or made by a function, says none here. */
const projectSchema = z.looseObject({
  test: z.looseObject({ include: globsSchema, exclude: globsSchema }),
});
type TestFiles = Inferred<typeof projectSchema>["test"];

const filesOfOne = (root: Folder, test: TestFiles | ViteUserConfig["test"]): Files =>
  globSync(test?.include ?? configDefaults.include, {
    cwd: root,
    exclude: test?.exclude ?? configDefaults.exclude,
  }).length;

/** How many test files `config` runs from `root`: each of its projects' too, a file in two of them counted twice, as a report has it. */
export const filesOf = (root: Folder, { test }: ViteUserConfig): Files => {
  if (test?.projects === undefined) return filesOfOne(root, test);
  const written = test.projects.flatMap((project) => {
    const { data } = projectSchema.safeParse(project);
    return data === undefined ? [] : [data.test];
  });
  return written.reduce<Files>((sum, one) => sum + filesOfOne(root, one), 0);
};

/** The usual time kept for `kind`; none where none is kept, or it can't be read. */
export const usualOf = (root: Folder, kind: TestReport): Ms | undefined => {
  try {
    const kept = readFileSync(usualFileOf(root, kind), "utf8");
    return usualSchema.parse(JSON.parse(kept)).usualMs;
  } catch {
    return undefined;
  }
};

/**
 * A whole run's usual time kept, from the report it left. None from one that failed, which may have ended at once, as by an
 * import that's broken (cl-rp1/556), nor from a report older than `since`, as a run that was stopped leaves.
 */
export const keepUsual = (root: Folder, kind: TestReport, since: Ms): void => {
  const report = readFileSync(join(root, testReportOf(kind)), "utf8");
  const { startTime, success, testResults } = reportSchema.parse(JSON.parse(report));
  if (!success || startTime < since || testResults.length === 0) return;
  const usualMs = testResults.reduce((sum, file) => sum + (file.endTime - file.startTime), 0);
  writeFileSync(usualFileOf(root, kind), JSON.stringify({ usualMs }));
};

/** What a suite asks for, of a computer that gives it `most` at the most. */
export interface Asked {
  readonly want: Workers;
  /** The fewest it starts with: it waits for them, however long. One for a short suite. */
  readonly least: Workers;
  /** How long it waits for all it wants, before its least will do: a tenth of its usual time. */
  readonly patience: Ms;
}

const PATIENCE_SHARE = 0.1;

/** What's known of a suite: its usual time, where it has one, its files, and the most it may have. */
interface SuiteKnown {
  readonly usual: Ms | undefined;
  readonly files: Files;
  readonly most: Workers;
}

/**
 * A suite that's long, by `rules`, wants all it's let have, and no more than its files; a short one its share by its
 * time. One never run counts as long (cl-rp1/529): it has no usual time to wait a tenth of, so its least will do at once.
 */
export const askedBy = (
  { usual, files, most }: SuiteKnown,
  rules: Pick<CheckWorkers, "longFromSeconds" | "leastForLong">,
): Asked => {
  const all = Math.max(1, Math.min(most, files));
  if (usual === undefined) {
    return { want: all, least: Math.min(rules.leastForLong, all), patience: 0 };
  }
  const share = Math.min(1, usual / (rules.longFromSeconds * 1000));
  const want = Math.max(1, Math.min(all, Math.ceil(most * share)));
  return share < 1
    ? { want, least: 1, patience: 0 }
    : { want, least: Math.min(rules.leastForLong, want), patience: usual * PATIENCE_SHARE };
};

/** What a run of part of a suite asks: a long suite's least, or its files where they're fewer, and it starts with one. */
export const partAsks = (
  files: Files,
  most: Workers,
  least: CheckWorkers["leastForLong"],
): Asked => ({
  want: Math.max(1, Math.min(most, files, least)),
  least: 1,
  patience: 0,
});
