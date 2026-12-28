import { defaultBranded, freeText } from "dalbo-brands";
import { z } from "zod";
import type { FileText } from "#src/quick/quick.contract.ts";
import { checkTaskSchema, type StageEnd } from "./stages.contract.ts";

/**
 * How a stage ended, by moon's own report of it, `.moon/cache/runReport.json`, and never by its text (slice-047b, Design 5).
 *
 * **A stage that was stopped names no check:** moon writes each suite it was running as `failed`, as if by its own fault, and only the
 * run's own `status` tells the two apart, `terminated` or `interrupted` (tried on moon 2.6.10, 2026-12-27).
 */

const reportSchema = z.object({
  /** `aborted` is moon's word for having stopped at the first failure. */
  status: z.enum(["completed", "aborted"]),
  actions: z.array(
    z.object({
      label: freeText("an action, as moon names it: `RunTask(dalbo:lint)`"),
      status: freeText("how it ended, in moon's word"),
    }),
  ),
});
const passedSchema = z.enum(["passed", "cached", "cached-from-remote", "skipped"]);
const taskSchema = defaultBranded("RunTaskLabel", z.string().regex(/^RunTask\(.+\)$/u))
  .schema()
  .transform((label) => label.slice("RunTask(".length, -1))
  .pipe(checkTaskSchema);
const failedSchema = z.tuple([checkTaskSchema], checkTaskSchema);

/** Null where it can't be read, as one cut short, or is of a run that was stopped. */
const readable = (report: FileText) => {
  try {
    return reportSchema.safeParse(JSON.parse(report)).data ?? null;
  } catch {
    return null;
  }
};

/** A stage's run of moon, once it has ended. */
interface StageRan {
  /** moon exited 0, and nobody told it to stop. */
  readonly right: boolean;
  /** Null where moon wrote none for this run. */
  readonly report: FileText | null;
  readonly stopsAtFirst: boolean;
}

export const stageEndOf = (ran: StageRan): StageEnd => {
  const report = ran.report === null ? null : readable(ran.report);
  if (report === null) return { is: "failed-unread" };
  const tasks = failedSchema.safeParse(
    report.actions
      .filter(({ status }) => !passedSchema.safeParse(status).success)
      .flatMap(({ label }) => taskSchema.safeParse(label).data ?? []),
  );
  if (tasks.success)
    return {
      is: "failed",
      tasks: tasks.data,
      theRest: ran.stopsAtFirst || report.status === "aborted" ? "stopped" : "ran",
    };
  return { is: ran.right ? "passed" : "failed-unread" };
};
