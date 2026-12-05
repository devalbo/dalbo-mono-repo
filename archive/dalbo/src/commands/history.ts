import { join } from "node:path";
import type { Context } from "../adapters/ports.ts";
import type { Fact } from "../facts/schema.ts";
import { factId } from "../facts/store.ts";
import { type HistoryRow, type RunSource, historyRowSchema } from "../schemas/history.ts";
import { checkResultSchema } from "../schemas/result.ts";
import { checkNameSchema } from "../schemas/names.ts";
import { parseReport } from "../utils/parseReport.ts";
import { utcOf } from "../utils/utc.ts";
import { type CommandResult, failed, succeeded } from "./result.ts";
import { inStore, type StoreArgs, storeChoice } from "./facts.ts";
import { lastRun, millisOf, type TaskRun } from "./lastRun.ts";
import { smellFactsOf } from "./smells.ts";
import { findRoot, repoOf } from "./workspace.ts";

/** Where this repo's history lives: per machine, outside the repo, shared by every worktree. */
export const historyFile = async (ctx: Context, root: string): Promise<string> => {
  const base = ctx.env.historyDir ?? join(ctx.env.home, ".local", "share", "dalbo-history");
  const repoId = (await ctx.git.rootCommit(root)).slice(0, 12);
  return join(base, repoId, "tasks.jsonl");
};

/** Where a run happens: CI, an agent's linked worktree, or the main checkout. */
export const sourceOf = async (ctx: Context, root: string): Promise<RunSource> => {
  if (ctx.env.ci) {
    return "ci";
  }
  return (await ctx.git.isLinkedWorktree(root)) ? "worktree" : "local";
};

/**
 * How much of a run moon's cache answered: the tasks it replayed, of all, and the time that
 * saved. A replayed result keeps the time its check took when it really ran, so the saving is that
 * time less what the hit cost, summed over the cached checks. A cached task that isn't a dalbo
 * check (a site's build) has no such time and adds nothing.
 */
export interface CacheFigures {
  readonly tasks: number;
  readonly cached: number;
  /** Null when tasks were cached but none of them was a check with a time to count. */
  readonly savedMs: number | null;
}

/** The cache figures of a run's rows. */
export const cacheOf = (rows: readonly HistoryRow[]): CacheFigures => {
  const cached = rows.filter((row) => row.cached);
  const timed = cached.flatMap((row) =>
    row.finding === undefined ? [] : [Math.max(0, row.finding.realMs - row.ms)],
  );
  return {
    tasks: rows.length,
    cached: cached.length,
    savedMs:
      cached.length > 0 && timed.length === 0 ? null : timed.reduce((sum, ms) => sum + ms, 0),
  };
};

export interface Recorded {
  readonly rows: number;
  readonly file: string;
  readonly cache: CacheFigures;
  /** Facts written to the store, when one was named. */
  readonly facts?: number;
}

/** A history row as facts, in a repo: the task run, and a count fact for each of its counts. */
export const factsOf = (row: HistoryRow, repo: string): readonly [Fact, ...Fact[]] => {
  const { finding, resultMissing, run: runId, ...task } = row;
  const run: Fact = {
    type: "taskRun",
    repo,
    ...task,
    startedAt: task.startedAt ?? null,
    run: runId ?? null,
    checkStatus: finding?.status ?? (resultMissing === true ? "missing" : null),
    exceptions: finding?.exceptions ?? null,
    realMs: finding?.realMs ?? null,
  };
  const counts = Object.entries(finding?.counts ?? {}).map(([counter, value]): Fact => ({
    type: "taskCount",
    taskRun: factId(run),
    counter,
    value,
  }));
  return [run, ...counts];
};

/** What a task's check found: its result, that it left none, or nothing when it isn't a check. */
const findingOf = async (
  ctx: Context,
  task: TaskRun,
): Promise<Pick<HistoryRow, "finding" | "resultMissing">> => {
  if (!checkNameSchema.safeParse(task.task).success) {
    return {};
  }
  if (task.resultPath === undefined || !(await ctx.files.exists(task.resultPath))) {
    return { resultMissing: true };
  }
  const result = parseReport(
    checkResultSchema,
    await ctx.files.readText(task.resultPath),
    task.resultPath,
  );
  return {
    finding: {
      status: result.status,
      counts: result.counts,
      exceptions: result.exceptionsApplied.length,
      realMs: result.durationMs,
    },
  };
};

/** A run's facts: each row's task run and counts, and the smells a lint run found. */
const runFacts = async (
  ctx: Context,
  rows: readonly TaskRow[],
  repo: string,
): Promise<readonly Fact[]> => {
  const facts: Fact[] = [];
  for (const { task, row } of rows) {
    const [run, ...counts] = factsOf(row, repo);
    facts.push(run, ...counts, ...(await smellFactsOf(ctx, task, factId(run))));
  }
  return facts;
};

/** When the task started, as a row's field, if moon said. */
const startedOf = (task: TaskRun): Pick<HistoryRow, "startedAt"> => {
  const startedAt = utcOf(task.action.startedAt);
  return startedAt === undefined ? {} : { startedAt };
};

/** A task in moon's run, and its history row. */
interface TaskRow {
  readonly task: TaskRun;
  readonly row: HistoryRow;
}

/** moon's last run as history rows: each task, where it ran, and what its check found. */
const rowsOf = async (
  ctx: Context,
  root: string,
  tasks: readonly TaskRun[],
  run?: string,
): Promise<TaskRow[]> => {
  const source = await sourceOf(ctx, root);
  const worktree = await ctx.git.topLevel(root);
  const commit = await ctx.git.head(root);

  const rows: TaskRow[] = [];
  for (const task of tasks) {
    const row: HistoryRow = {
      ...(run === undefined ? {} : { run }),
      at: utcOf(task.action.finishedAt) ?? new Date(0).toISOString(),
      ...startedOf(task),
      project: task.project,
      task: task.task,
      ms: millisOf(task.action.duration),
      cached: task.action.status === "cached",
      status: task.action.status,
      ...(await findingOf(ctx, task)),
      source,
      machine: ctx.env.machine,
      worktree,
      commit,
    };
    rows.push({ task, row });
  }
  return rows;
};

/**
 * Appends moon's last run, one row per task, to the history. moon overwrites its run report on
 * every run, so this runs after each one. A dalbo check's row also carries what the check found,
 * or that it left no result. `run` names the run `dalbo all` began, when it's recording that one.
 */
export const record = async (
  ctx: Context,
  from: string,
  store?: StoreArgs,
  run?: string,
): Promise<CommandResult<Recorded>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  // A store given wrongly fails before anything is written.
  const choice = store === undefined ? undefined : storeChoice(store);
  if (choice !== undefined && !choice.success) {
    return choice;
  }
  const last = await lastRun(ctx, root);
  if (!last.success) {
    return last;
  }
  const taskRows = await rowsOf(ctx, root, last.data.tasks, run);
  const rows = taskRows.map(({ row }) => row);
  const cache = cacheOf(rows);
  const file = await historyFile(ctx, root);
  if (rows.length > 0) {
    await ctx.files.appendText(file, rows.map((row) => `${JSON.stringify(row)}\n`).join(""));
  }
  if (choice === undefined) {
    return succeeded({ rows: rows.length, file, cache });
  }
  const facts = await runFacts(ctx, taskRows, await repoOf(ctx, root));
  const written = await inStore(ctx, root, choice.data, (opened) => opened.write(facts));
  return succeeded({ rows: rows.length, file, cache, facts: written.written });
};

/** Every recorded row, oldest first; a malformed line fails loudly with its line number. */
export const readHistory = async (
  ctx: Context,
  from: string,
): Promise<CommandResult<readonly HistoryRow[]>> => {
  const root = await findRoot(ctx, from);
  if (root === undefined) {
    return failed("ROOT_NOT_FOUND", `no pnpm-workspace.yaml at or above ${from}`);
  }
  const file = await historyFile(ctx, root);
  if (!(await ctx.files.exists(file))) {
    return failed("HISTORY_EMPTY", `no history yet at ${file}; run dalbo first`);
  }
  const lines = (await ctx.files.readText(file)).split("\n").filter((line) => line.trim() !== "");
  return succeeded(
    lines.map((line, i) => parseReport(historyRowSchema, line, `${file}:${String(i + 1)}`)),
  );
};

/**
 * The cache figures of moon's last run in `root`, as `record` would count them; undefined when
 * there's no run to count (a run that left no report, or a workspace moon can't list).
 */
export const lastCache = async (ctx: Context, root: string): Promise<CacheFigures | undefined> => {
  try {
    const last = await lastRun(ctx, root);
    return last.success
      ? cacheOf((await rowsOf(ctx, root, last.data.tasks)).map(({ row }) => row))
      : undefined;
  } catch {
    return undefined;
  }
};
