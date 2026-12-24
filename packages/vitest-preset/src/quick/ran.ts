import { z } from "zod";
import { type TaskRan, taskRanSchema } from "./quick.contract.ts";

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
const ENDED: ReadonlyMap<string, TaskRan["how"]> = new Map([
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
