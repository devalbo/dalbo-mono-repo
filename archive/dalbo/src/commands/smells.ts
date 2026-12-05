import { dirname, join } from "node:path";
import type { Context } from "../adapters/ports.ts";
import { SMELL_REPORT } from "../checks/lint.ts";
import type { Fact, Stored } from "../facts/schema.ts";
import { oxlintReportSchema } from "../schemas/toolReports.ts";
import { parseReport } from "../utils/parseReport.ts";
import { type StoreArgs, withStore } from "./facts.ts";
import type { TaskRun } from "./lastRun.ts";
import type { CommandResult } from "./result.ts";
import { ofRepo } from "./coord.ts";

/**
 * Where a lint task's smell report is, when it's one to record: only from a lint run that really
 * ran. A cache hit had the same inputs as the run it replays, so it has the same smells, already
 * recorded under that run.
 */
const smellReportOf = (task: TaskRun): string | undefined =>
  task.task === "lint" && task.action.status !== "cached" && task.resultPath !== undefined
    ? join(dirname(dirname(task.resultPath)), SMELL_REPORT)
    : undefined;

/**
 * The measure in a smell's message: "too many lines (37)", "a complexity of 11". Null when the
 * message gives none.
 */
export const smellValue = (message: string): number | null => {
  const match = /\((\d+)\)|\bof (\d+)\b/u.exec(message);
  const digits = match?.[1] ?? match?.[2];
  return digits === undefined ? null : Number(digits);
};

/** The smells a lint task run found, as facts naming the run; none for any other task. */
export const smellFactsOf = async (
  ctx: Context,
  task: TaskRun,
  taskRun: string,
): Promise<readonly Fact[]> => {
  const path = smellReportOf(task);
  if (path === undefined || !(await ctx.files.exists(path))) {
    return [];
  }
  const report = parseReport(oxlintReportSchema, await ctx.files.readText(path), path);
  return report.diagnostics.map((diagnostic): Fact => {
    const span = diagnostic.labels?.[0]?.span;
    const rule = diagnostic.code ?? "unknown";
    const message = diagnostic.message ?? rule;
    return {
      type: "smell",
      taskRun,
      file: diagnostic.filename ?? "unknown",
      rule,
      line: span?.line ?? null,
      column: span?.column ?? null,
      value: smellValue(message),
      message,
    };
  });
};

/** One project's smells, from its latest lint run that measured them. */
export interface ProjectSmells {
  readonly project: string;
  readonly at: string;
  readonly commit: string;
  readonly smells: readonly Stored<"smell">[];
}

/** The facts the smell query reads. */
export interface SmellFacts {
  readonly tasks: readonly Stored<"taskRun">[];
  readonly counts: readonly Stored<"taskCount">[];
  readonly smells: readonly Stored<"smell">[];
}

/**
 * Each project's smells as of its latest lint run that measured them: a run that really ran and
 * counted smells (lint runs from before the smell pass counted none, and say nothing). Worst
 * first: by rule, then by measure.
 */
export const latestSmells = (facts: SmellFacts, project?: string): readonly ProjectSmells[] => {
  const measured = new Set(
    facts.counts.filter((count) => count.counter === "smells").map((count) => count.taskRun),
  );
  const latest = new Map<string, Stored<"taskRun">>();
  for (const run of facts.tasks) {
    const before = latest.get(run.project);
    if (
      run.task === "lint" &&
      measured.has(run.id) &&
      (project === undefined || run.project === project) &&
      (before === undefined || run.at > before.at)
    ) {
      latest.set(run.project, run);
    }
  }
  return [...latest.values()]
    .toSorted((a, b) => a.project.localeCompare(b.project))
    .map((run) => ({
      project: run.project,
      at: run.at,
      commit: run.commit,
      smells: facts.smells
        .filter((smell) => smell.taskRun === run.id)
        .toSorted((a, b) => a.rule.localeCompare(b.rule) || (b.value ?? 0) - (a.value ?? 0)),
    }));
};

/** `dalbo smells [--project p]`: each project's smells, from the store. */
export const listSmells = (
  ctx: Context,
  from: string,
  args: StoreArgs,
  project?: string,
): Promise<CommandResult<readonly ProjectSmells[]>> =>
  withStore(ctx, from, args, async (store, repo) =>
    latestSmells(
      {
        tasks: ofRepo(await store.list("taskRun"), repo),
        counts: await store.list("taskCount"),
        smells: await store.list("smell"),
      },
      project,
    ),
  );
