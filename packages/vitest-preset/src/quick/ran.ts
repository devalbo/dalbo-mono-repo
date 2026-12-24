import { z } from "zod";
import {
  type ChangedPath,
  changedPathSchema,
  percentSchema,
  type QuickRun,
  type TaskRan,
  taskRanSchema,
} from "./quick.contract.ts";

/** moon's own report of a run, `.moon/cache/runReport.json`, as far as this looks (slice-031g). */

const reportSchema = z.object({
  actions: z.array(
    z.object({
      label: z.string(),
      status: z.string(),
      duration: z.object({ secs: z.number(), nanos: z.number() }).nullish(),
    }),
  ),
});

/** moon's words for how one ended; any other, as `aborted` or `timed-out`, is one that didn't pass. */
const ENDED: ReadonlyMap<unknown, TaskRan["how"]> = new Map([
  ["passed", "passed"],
  ["cached", "cached"],
  ["cached-from-remote", "cached"],
  ["skipped", "skipped"],
]);

/** How each asked for ended. One the report hasn't was never started, and is said to be. */
export const tasksRan = (
  report: unknown,
  asked: readonly TaskRan["task"][],
): readonly TaskRan[] => {
  const { actions } = reportSchema.parse(report);
  return asked.map((task) => {
    const found = actions.find(({ label }) => label === `RunTask(${task})`);
    if (found === undefined) return taskRanSchema.parse({ task, how: "not-started", took: 0 });
    const { secs, nanos } = found.duration ?? { secs: 0, nanos: 0 };
    return taskRanSchema.parse({
      task,
      how: ENDED.get(found.status) ?? "failed",
      took: secs + nanos / 1e9,
    });
  });
};

const measureSchema = z.object({
  total: z.number().nonnegative(),
  covered: z.number().nonnegative(),
});
const measuresSchema = z.object({
  lines: measureSchema,
  branches: measureSchema,
  functions: measureSchema,
  statements: measureSchema,
});
type Measures = z.output<typeof measuresSchema>;
const MEASURES = ["lines", "branches", "functions", "statements"] as const;
const coverageSummarySchema = z.record(z.string(), measuresSchema);

/** Never rounded up: 100 is said of all of it alone. */
const percentOf = (all: readonly Measures[], which: (typeof MEASURES)[number]) => {
  const total = all.reduce((sum, one) => sum + one[which].total, 0);
  const covered = all.reduce((sum, one) => sum + one[which].covered, 0);
  return total === 0 ? 100 : Math.floor((covered / total) * 1000) / 10;
};

/**
 * What the unit tests that ran cover of their own packages, from each one's `coverage-summary.json`: the lowest of its four
 * measures, and each file short in any. Null where none ran to its end, since a run that fails writes none.
 */
export const coverageSeen = (
  summaries: readonly unknown[],
  root: ChangedPath,
): QuickRun["coverage"] => {
  const read = summaries.map((summary) => coverageSummarySchema.parse(summary));
  const files = read.flatMap((summary) =>
    Object.entries(summary).filter(([path]) => path !== "total"),
  );
  if (read.length === 0) return null;
  const all = files.map(([, measures]) => measures);
  return {
    percent: percentSchema.parse(Math.min(...MEASURES.map((which) => percentOf(all, which)))),
    shortIn: files
      .filter(([, measures]) => MEASURES.some((which) => percentOf([measures], which) < 100))
      .map(([path]) => changedPathSchema.parse(path.replace(`${root}/`, ""))),
  };
};
