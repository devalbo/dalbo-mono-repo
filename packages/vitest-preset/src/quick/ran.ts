import { counted, type DeepReadonly, freeText, type Inferred } from "dalbo-brands";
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

export const reportSchema = z.object({
  actions: z.array(
    z.object({
      label: freeText("an action, as moon names it: `RunTask(dalbo:lint)`"),
      status: freeText("how it ended, in moon's word"),
      duration: z
        .object({
          secs: counted("whole seconds", z.number()),
          nanos: counted("and nanoseconds past them", z.number()),
        })
        .nullish(),
    }),
  ),
});

/** moon's words for how one ended; any other, as `aborted` or `timed-out`, is one that didn't pass. */
const endedSchema = z.union([
  z.enum(["passed", "cached", "skipped"]),
  z.literal("cached-from-remote").transform((): "cached" => "cached"),
]);

/** How each asked for ended. One the report hasn't was never started, and is said to be. */
export const tasksRan = (
  report: DeepReadonly<z.input<typeof reportSchema>>,
  asked: readonly TaskRan["task"][],
): readonly TaskRan[] => {
  const { actions } = reportSchema.parse(report);
  return asked.map((task) => {
    const found = actions.find(({ label }) => label === `RunTask(${task})`);
    if (found === undefined) return taskRanSchema.parse({ task, how: "not-started", took: 0 });
    const { secs, nanos } = found.duration ?? { secs: 0, nanos: 0 };
    return taskRanSchema.parse({
      task,
      how: endedSchema.safeParse(found.status).data ?? "failed",
      took: secs + nanos / 1e9,
    });
  });
};

const measureSchema = z.object({
  total: counted("lines, branches, functions or statements", z.number().nonnegative()),
  covered: counted("those of them that ran", z.number().nonnegative()),
});
const measureNameSchema = z.enum(["lines", "branches", "functions", "statements"]);
const measuresSchema = z.object({
  lines: measureSchema,
  branches: measureSchema,
  functions: measureSchema,
  statements: measureSchema,
});
type Measures = Inferred<typeof measuresSchema>;
export const coverageSummarySchema = z.record(
  freeText("a file's path, or `total`"),
  measuresSchema,
);

type CoverageSummary = DeepReadonly<z.input<typeof coverageSummarySchema>>;

/** Never rounded up: 100 is said of all of it alone. */
const percentOf = (all: readonly Measures[], which: Inferred<typeof measureNameSchema>) => {
  const total = all.reduce((sum, one) => sum + one[which].total, 0);
  const covered = all.reduce((sum, one) => sum + one[which].covered, 0);
  return total === 0 ? 100 : Math.floor((covered / total) * 1000) / 10;
};

/**
 * What the unit tests that ran cover of their own packages, from each one's `coverage-summary.json`: the lowest of its four
 * measures, and each file short in any. Null where none ran to its end, since a run that fails writes none.
 */
export const coverageSeen = (
  summaries: readonly CoverageSummary[],
  root: ChangedPath,
): QuickRun["coverage"] => {
  const read = summaries.map((summary) => coverageSummarySchema.parse(summary));
  const files = read.flatMap((summary) =>
    Object.entries(summary).filter(([path]) => path !== "total"),
  );
  if (read.length === 0) return null;
  const all = files.map(([, measures]) => measures);
  const names = measureNameSchema.options;
  const percents = names.map((which) => percentOf(all, which));
  return {
    percent: percentSchema.parse(Math.min(...percents)),
    shortIn: files
      .filter(([, measures]) => names.some((which) => percentOf([measures], which) < 100))
      .map(([path]) => changedPathSchema.parse(path.replace(`${root}/`, ""))),
  };
};
