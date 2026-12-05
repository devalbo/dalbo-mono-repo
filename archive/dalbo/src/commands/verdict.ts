import type { Context } from "../adapters/ports.ts";
import { checkNameSchema } from "../schemas/names.ts";
import { type CheckResult, checkResultSchema } from "../schemas/result.ts";
import { parseReport } from "../utils/parseReport.ts";
import { lastRun } from "./lastRun.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { findRoot } from "./workspace.ts";

export interface Verdict {
  readonly passed: readonly CheckResult[];
  readonly failed: readonly CheckResult[];
  /** Checks a whole-check exception kept from running: not failures, and never counted as passes. */
  readonly skipped: readonly CheckResult[];
  /** Check tasks moon ran that left no result: the check crashed before writing one. */
  readonly missing: readonly string[];
  /** Other tasks (a site's build) that moon says failed; they write no result of their own. */
  readonly tasksFailed: readonly string[];
}

/** moon's statuses for a task that did its job, or was rightly not run. */
const TASK_OK: ReadonlySet<string> = new Set(["passed", "cached", "skipped"]);

export const verdictPassed = (verdict: Verdict): boolean =>
  verdict.failed.length === 0 && verdict.missing.length === 0 && verdict.tasksFailed.length === 0;

/**
 * Pass or fail for moon's last run. A check task is judged by its result file, not moon's exit code
 * (every check is allowed to fail so all of them run); any other task by moon's status.
 */
export const verdict = async (ctx: Context, from: string): Promise<CommandResult<Verdict>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const run = await lastRun(ctx, root);
  if (!run.success) {
    return run;
  }
  const results: CheckResult[] = [];
  const missing: string[] = [];
  const tasksFailed: string[] = [];
  for (const task of run.data.tasks) {
    if (!checkNameSchema.safeParse(task.task).success) {
      if (!TASK_OK.has(task.action.status)) {
        tasksFailed.push(task.target);
      }
      continue;
    }
    if (task.resultPath === undefined || !(await ctx.files.exists(task.resultPath))) {
      missing.push(task.target);
      continue;
    }
    results.push(
      parseReport(checkResultSchema, await ctx.files.readText(task.resultPath), task.resultPath),
    );
  }
  return succeeded({
    passed: results.filter((r) => r.status === "pass"),
    failed: results.filter((r) => r.status === "fail"),
    skipped: results.filter((r) => r.status === "skipped"),
    missing,
    tasksFailed,
  });
};
