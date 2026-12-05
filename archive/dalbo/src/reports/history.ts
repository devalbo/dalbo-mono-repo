import { latestSmells } from "../commands/smells.ts";
import { summarizeRuns } from "../commands/runs.ts";
import type { Stored } from "../facts/schema.ts";
import { quantile } from "../utils/stats.ts";
import { between, inWindow, type ReportFacts, type ReportHere } from "./facts.ts";
import type { ReportData, Series } from "./schema.ts";

const oldestFirst = <R extends { readonly at: string }>(a: R, b: R): number =>
  Date.parse(a.at) - Date.parse(b.at);

/** Each run in the window, newest first, with the series to chart them oldest first. */
export const buildRuns = (
  facts: ReportFacts,
  here: ReportHere,
  since: number | null,
): ReportData<"runs"> => {
  const ends = new Map(facts.runEnded.map((end) => [end.run, end]));
  const runs = summarizeRuns(
    { started: facts.runStarted, ended: facts.runEnded, tasks: facts.taskRun },
    here,
  )
    .filter((run) => inWindow(run.at, since))
    .map((run) => {
      const end = ends.get(run.id);
      return {
        id: run.id,
        at: run.at,
        owner: run.owner,
        state: run.state,
        durationMs: end === undefined ? null : between(run.at, end.at),
        tasks: run.recorded,
        cached: run.cached,
        savedMs: run.savedMs,
        complete: run.complete,
      };
    });
  return { runs, outcomes: outcomesOf(runs), series: runSeries(runs) };
};

type RunRow = ReportData<"runs">["runs"][number];

/** How many runs ended each way, by state. */
const outcomesOf = (runs: readonly RunRow[]): ReportData<"runs">["outcomes"] => {
  const outcomes = new Map<string, number>();
  for (const run of runs) {
    outcomes.set(run.state, (outcomes.get(run.state) ?? 0) + 1);
  }
  return [...outcomes]
    .toSorted(([a], [b]) => a.localeCompare(b))
    .map(([state, count]) => ({ state, count }));
};

/** The runs' duration, cache share and saving, oldest first, a gap where a run has none. */
const runSeries = (runs: readonly RunRow[]): Series[] => {
  const charted = runs.toSorted(oldestFirst);
  const seriesOf = (
    name: string,
    unit: Series["unit"],
    y: (run: RunRow) => number | null,
  ): Series => ({
    name,
    unit,
    points: charted.map((run) => ({ x: run.at, y: y(run) })),
  });
  return [
    seriesOf("duration", "ms", (run) => run.durationMs),
    seriesOf("cache share", "ratio", (run) => (run.tasks === 0 ? null : run.cached / run.tasks)),
    seriesOf("saved by the cache", "ms", (run) => run.savedMs),
  ];
};

/** Each project × task in the window: real runs' times, cache hits counted apart, slowest first. */
export const buildTasks = (
  facts: ReportFacts,
  since: number | null,
  project?: string,
): ReportData<"tasks"> => {
  const groups = new Map<string, { project: string; task: string; runs: Stored<"taskRun">[] }>();
  for (const run of facts.taskRun) {
    if (inWindow(run.at, since) && (project === undefined || run.project === project)) {
      const key = `${run.project}:${run.task}`;
      const group = groups.get(key) ?? { project: run.project, task: run.task, runs: [] };
      group.runs.push(run);
      groups.set(key, group);
    }
  }
  const tasks = [...groups.values()].map(({ runs, ...named }) => {
    const real = runs.filter((run) => !run.cached).toSorted(oldestFirst);
    const times = real.map((run) => run.ms);
    return {
      ...named,
      runs: real.length,
      cached: runs.length - real.length,
      medianMs: quantile(times, 0.5) ?? null,
      p95Ms: quantile(times, 0.95) ?? null,
      lastMs: times.at(-1) ?? null,
      trend: {
        name: "real run time",
        unit: "ms" as const,
        points: real.map((run) => ({ x: run.at, y: run.ms })),
      },
    };
  });
  return {
    tasks: tasks.toSorted(
      (a, b) =>
        (b.medianMs ?? -1) - (a.medianMs ?? -1) ||
        `${a.project}:${a.task}`.localeCompare(`${b.project}:${b.task}`),
    ),
  };
};

/** Each project's smells: the latest by rule, and the count over its measured lint runs. */
export const buildSmells = (
  facts: ReportFacts,
  since: number | null,
  project?: string,
): ReportData<"smells"> => {
  const runs = new Map(facts.taskRun.map((run) => [run.id, run]));
  /** Each measured lint run's smell count, with its run: counts of runs not yet synced are left out. */
  const counted = facts.taskCount
    .filter((count) => count.counter === "smells")
    .flatMap((count) => {
      const run = runs.get(count.taskRun);
      return run === undefined || !inWindow(run.at, since) ? [] : [{ run, value: count.value }];
    })
    .toSorted((a, b) => oldestFirst(a.run, b.run));
  const latest = latestSmells(
    { tasks: facts.taskRun, counts: facts.taskCount, smells: facts.smell },
    project,
  );
  const projects = latest.map((each) => {
    const rules = new Map<string, number>();
    for (const smell of each.smells) {
      rules.set(smell.rule, (rules.get(smell.rule) ?? 0) + 1);
    }
    return {
      project: each.project,
      latest: each.smells.length,
      byRule: [...rules]
        .map(([rule, count]) => ({ rule, count }))
        .toSorted((a, b) => b.count - a.count || a.rule.localeCompare(b.rule)),
      trend: {
        name: "smells",
        unit: "count" as const,
        points: counted
          .filter(({ run }) => run.project === each.project)
          .map(({ run, value }) => ({ x: run.at, y: value })),
      },
    };
  });
  return {
    projects: projects.toSorted(
      (a, b) => b.latest - a.latest || a.project.localeCompare(b.project),
    ),
  };
};
