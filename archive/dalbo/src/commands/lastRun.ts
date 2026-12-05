import { join } from "node:path";
import type { Context } from "../adapters/ports.ts";
import { type MoonAction, moonRunReportSchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { resultPath } from "./runCheck.ts";
import { listProjects } from "./workspace.ts";

/** One task in moon's last run, and where its dalbo result would be. */
export interface TaskRun {
  readonly target: string;
  readonly project: string;
  readonly task: string;
  readonly action: MoonAction;
  /** Undefined when moon names a project it doesn't list (it was removed since). */
  readonly resultPath: string | undefined;
}

/** What moon's last run did: each task it ran. */
export interface LastRun {
  readonly tasks: readonly TaskRun[];
}

/** moon's duration in whole milliseconds; none counts as 0. */
export const millisOf = (duration: MoonAction["duration"]): number =>
  duration === null || duration === undefined
    ? 0
    : Math.round(duration.secs * 1000 + duration.nanos / 1e6);

/** Where moon writes its run report; every moon run replaces it. */
export const runReportPath = (root: string): string =>
  join(root, ".moon", "cache", "runReport.json");

/** The tasks in moon's last run (`.moon/cache/runReport.json`, overwritten by every run). */
export const lastRun = async (ctx: Context, root: string): Promise<CommandResult<LastRun>> => {
  const reportPath = runReportPath(root);
  if (!(await ctx.files.exists(reportPath))) {
    return failed("REPORT_MISSING", `no moon run report at ${reportPath}; run moon first`);
  }
  const report = parseReport(
    moonRunReportSchema,
    await ctx.files.readText(reportPath),
    "moon's run report",
  );
  const projects = new Map((await listProjects(ctx, root)).map((p) => [p.id, p.root]));
  const tasks = report.actions.flatMap((action): TaskRun[] => {
    const target = action.node.params?.target;
    if (action.node.action !== "run-task" || target === undefined) {
      return [];
    }
    const [project = "", task = ""] = target.split(":");
    const projectRoot = projects.get(project);
    return [
      {
        target,
        project,
        task,
        action,
        resultPath: projectRoot === undefined ? undefined : resultPath(projectRoot, task),
      },
    ];
  });
  return succeeded({ tasks });
};
