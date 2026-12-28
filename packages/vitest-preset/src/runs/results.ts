import { counted, freeText, type Inferred } from "dalbo-brands";
import { z } from "zod";
import { type DevCheckType, devCheckTypeSchema } from "#src/daily/checkList.contract.ts";
import type { FileText } from "#src/quick/quick.contract.ts";
import { checkTaskSchema } from "./stages.contract.ts";

/**
 * How each check ended in each package, by moon's own report (slice-003a4, Design 13).
 *
 * **Where the run was stopped,** moon writes what was still going down as failed (tried on moon 2.6.10, 2026-12-28). So one is failed there only
 * where it has an exit code of its own and ended before the stop came; any other is `not-known`.
 */

const millisSchema = counted("milliseconds", z.number().nonnegative());
export type Millis = Inferred<typeof millisSchema>;
const wordSchema = freeText("one of moon's own words");
/** A moment as moon writes it: UTC, with nothing on it to say so. */
const momentSchema = freeText("a moment, in UTC").transform((at) => Date.parse(`${at}Z`));

const operationSchema = z.object({
  meta: z.object({
    type: wordSchema,
    hash: freeText("what the task reads, as one mark").nullable().default(null),
    exitCode: counted("an exit code", z.int()).nullable().default(null),
  }),
});
const actionSchema = z.object({
  label: wordSchema,
  status: wordSchema,
  duration: z
    .object({
      secs: counted("whole seconds", z.number()),
      nanos: counted("and past them", z.number()),
    })
    .nullish(),
  finishedAt: momentSchema.nullable().default(null),
  operations: z.array(operationSchema).default([]),
});
type Action = Inferred<typeof actionSchema>;
const reportSchema = z.object({ status: wordSchema, actions: z.array(actionSchema) });

/** How one ended. */
// distinct set: what this program tells, and dalbo's contract what dalbo reads: they meet in a file alone, held to each other by a test.
type How = "passed" | "failed" | "not-known";
/** One check's result in one package, or in the root: dalbo's contract has the words. */
export interface CheckEnded {
  readonly check: DevCheckType;
  readonly place: ReturnType<typeof placeOf>;
  readonly how: How;
  readonly fromCache: ReturnType<typeof Boolean>;
  readonly tookMs: Millis;
  readonly waitedMs: Millis | null;
  readonly filesRead: Inferred<typeof operationSchema>["meta"]["hash"];
}

/** What's known of a stage's run beside its report. */
export interface RunSeen {
  /** When it was told to stop; null where nobody told it. */
  readonly stoppedAt: Millis | null;
  /** How long a check waited for workers there; null where it asks for none, or nobody knows. */
  readonly waited: (check: DevCheckType, place: CheckEnded["place"]) => Millis | null;
}

const FROM_CACHE: ReadonlySet<Action["status"]> = new Set<Action["status"]>(
  z.array(wordSchema).parse(["cached", "cached-from-remote"]),
);
const PASSED = wordSchema.parse("passed");
/** Never run, since what it waits for failed: it hasn't ended, so nothing's told of it. */
const SKIPPED = wordSchema.parse("skipped");
const stoppedSchema = z.enum(["terminated", "interrupted"]);

const placeSchema = freeText("a package's folder, or `root`");
const placeOf = (task: Inferred<typeof checkTaskSchema>) =>
  placeSchema.parse(task.split(":", 1)[0]);
const LABEL = /^RunTask\((?<task>.+)\)$/u;

/** The check an action ran, and where; null for a step of moon's own, or a task that's no check. */
const checkIn = ({ label }: Action): Pick<CheckEnded, "check" | "place"> | null => {
  const task = checkTaskSchema.safeParse(LABEL.exec(label)?.groups?.task);
  if (!task.success) return null;
  const check = devCheckTypeSchema.safeParse(task.data.split(":")[1]);
  return check.success ? { check: check.data, place: placeOf(task.data) } : null;
};

const endedByItself = (
  { operations, finishedAt }: Action,
  stoppedAt: Millis | null,
): CheckEnded["fromCache"] =>
  stoppedAt !== null &&
  finishedAt !== null &&
  finishedAt < stoppedAt &&
  operations.some(({ meta }) => meta.exitCode !== null);

const howIn = (
  action: Action,
  wasStopped: CheckEnded["fromCache"],
  seen: RunSeen,
): CheckEnded["how"] => {
  if (action.status === PASSED || FROM_CACHE.has(action.status)) return "passed";
  return !wasStopped || endedByItself(action, seen.stoppedAt) ? "failed" : "not-known";
};

const tookIn = ({ duration }: Action): Millis =>
  millisSchema.parse(Math.round((duration?.secs ?? 0) * 1000 + (duration?.nanos ?? 0) / 1e6));

const markIn = ({ operations }: Action): CheckEnded["filesRead"] =>
  operations.find(({ meta }) => meta.hash !== null)?.meta.hash ?? null;

const reportIn = (text: FileText | null) => {
  if (text === null) return null;
  try {
    return reportSchema.safeParse(JSON.parse(text)).data ?? null;
  } catch {
    return null;
  }
};

/** Every check's that has ended, or had begun. None where moon wrote no report, or none that can be read. */
export const resultsIn = (text: FileText | null, seen: RunSeen): readonly CheckEnded[] => {
  const report = reportIn(text);
  if (report === null) return [];
  const wasStopped = seen.stoppedAt !== null || stoppedSchema.safeParse(report.status).success;
  return report.actions
    .filter(({ status }) => status !== SKIPPED)
    .flatMap((action) => {
      const ran = checkIn(action);
      if (ran === null) return [];
      const fromCache = FROM_CACHE.has(action.status);
      return [
        {
          ...ran,
          how: howIn(action, wasStopped, seen),
          fromCache,
          tookMs: tookIn(action),
          waitedMs: fromCache ? null : seen.waited(ran.check, ran.place),
          filesRead: markIn(action),
        },
      ];
    });
};
