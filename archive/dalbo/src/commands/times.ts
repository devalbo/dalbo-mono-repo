import type { Context } from "../adapters/ports.ts";
import type { HistoryFinding, HistoryRow } from "../schemas/history.ts";
import { quantile } from "../utils/stats.ts";
import { type CommandResult, succeeded } from "./result.ts";
import { readHistory } from "./history.ts";

export interface TimesFilter {
  readonly project: string | undefined;
  readonly task: string | undefined;
}

/** One project × task across every recorded run. Cache hits are counted apart from real runs. */
export interface TaskTiming {
  readonly target: string;
  readonly runs: number;
  readonly hits: number;
  readonly medianMs: number | undefined;
  readonly p95Ms: number | undefined;
  /** The last run's finding, or `missing` when the last run left no result file. */
  readonly lastFinding: HistoryFinding | "missing" | undefined;
}

const matches = (row: HistoryRow, filter: TimesFilter): boolean =>
  (filter.project === undefined || row.project === filter.project) &&
  (filter.task === undefined || row.task === filter.task);

/** The last checked run's finding; a run that left no result is a finding of its own. */
const lastFindingOf = (runs: readonly HistoryRow[]): TaskTiming["lastFinding"] => {
  const last = runs.findLast((r) => r.finding !== undefined || r.resultMissing === true);
  return last?.resultMissing === true ? "missing" : last?.finding;
};

export const timings = (
  rows: readonly HistoryRow[],
  filter: TimesFilter,
): readonly TaskTiming[] => {
  const byTarget = new Map<string, HistoryRow[]>();
  for (const row of rows.filter((r) => matches(r, filter))) {
    const target = `${row.project}:${row.task}`;
    byTarget.set(target, [...(byTarget.get(target) ?? []), row]);
  }
  return [...byTarget.entries()]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([target, runs]): TaskTiming => {
      const real = runs.filter((r) => !r.cached).map((r) => r.ms);
      return {
        target,
        runs: real.length,
        hits: runs.length - real.length,
        medianMs: quantile(real, 0.5),
        p95Ms: quantile(real, 0.95),
        lastFinding: lastFindingOf(runs),
      };
    });
};

/** How long each task takes, by project, over every run this machine has recorded. */
export const times = async (
  ctx: Context,
  from: string,
  filter: TimesFilter,
): Promise<CommandResult<readonly TaskTiming[]>> => {
  const history = await readHistory(ctx, from);
  return history.success ? succeeded(timings(history.data, filter)) : history;
};
