import type { PackageException } from "../commands/exceptions.ts";
import type { CacheFigures } from "../commands/history.ts";
import { savedText, short } from "../commands/merge/record.ts";
import type { RunSummary } from "../commands/runs.ts";
import type { ProjectSmells } from "../commands/smells.ts";
import type { CommandError } from "../commands/result.ts";
import type { TaskTiming } from "../commands/times.ts";
import { type Verdict, verdictPassed } from "../commands/verdict.ts";
import type { CheckResult } from "../schemas/result.ts";

const countsText = (counts: Readonly<Record<string, number>>): string =>
  Object.entries(counts)
    .map(([key, value]) => `${key} ${String(value)}`)
    .join(", ");

const MARK: Readonly<Record<CheckResult["status"], string>> = {
  pass: "✓",
  fail: "✗",
  skipped: "–",
};

export const renderResult = (result: CheckResult): string => {
  const excepted = result.exceptionsApplied.length;
  const exceptions =
    excepted === 0 ? "" : ` (${String(excepted)} exception${excepted === 1 ? "" : "s"})`;
  const counts = countsText(result.counts);
  return `${MARK[result.status]} ${result.check} ${result.package}${counts === "" ? "" : `: ${counts}`}${exceptions}`;
};

export const renderVerdict = (verdict: Verdict): string => {
  const lines = [
    ...verdict.skipped.map(renderResult),
    ...verdict.failed.map(renderResult),
    ...verdict.missing.map((target) => `✗ ${target}: no result (the check crashed)`),
    ...verdict.tasksFailed.map((target) => `✗ ${target}: the task failed`),
  ];
  const failures = verdict.failed.length + verdict.missing.length + verdict.tasksFailed.length;
  const skipped =
    verdict.skipped.length === 0 ? "" : `, ${String(verdict.skipped.length)} skipped by exception`;
  const summary = verdictPassed(verdict)
    ? `dalbo: all ${String(verdict.passed.length)} checks passed${skipped}`
    : `dalbo: ${String(failures)} failed, ${String(verdict.passed.length)} passed${skipped}`;
  return [...lines, summary].join("\n");
};

const ms = (value: number | undefined): string =>
  value === undefined ? "-" : `${String(value)}ms`;

export const renderTimes = (rows: readonly TaskTiming[]): string => {
  const width = Math.max(6, ...rows.map((row) => row.target.length));
  const header = `${"target".padEnd(width)}  ${"runs".padStart(5)}  ${"hits".padStart(5)}  ${"median".padStart(9)}  ${"p95".padStart(9)}  last finding`;
  const body = rows.map((row) => {
    const finding =
      row.lastFinding === undefined
        ? ""
        : row.lastFinding === "missing"
          ? "missing: no result (the check crashed or was stopped)"
          : `${row.lastFinding.status} ${countsText(row.lastFinding.counts)}`.trimEnd();
    return `${row.target.padEnd(width)}  ${String(row.runs).padStart(5)}  ${String(row.hits).padStart(5)}  ${ms(row.medianMs).padStart(9)}  ${ms(row.p95Ms).padStart(9)}  ${finding}`.trimEnd();
  });
  return [header, ...body].join("\n");
};

export const renderExceptions = (all: readonly PackageException[]): string =>
  all.length === 0
    ? "dalbo: no exceptions"
    : all
        .map(({ package: name, exception }) => {
          const files =
            exception.files === undefined ? "(whole check)" : exception.files.join(", ");
          return `${name}  ${exception.check}  ${files}\n    why: ${exception.why}`;
        })
        .join("\n");

export const renderError = (error: CommandError): string =>
  `dalbo: ${error.code}: ${error.message}`;

/** The cache's share of a run: `34 of 36 tasks, saved 37s`. */
export const cacheText = (cache: CacheFigures): string => {
  const saved = savedText(cache.cached, cache.savedMs);
  return `${String(cache.cached)} of ${String(cache.tasks)} tasks${saved}`;
};

export const renderCache = (cache: CacheFigures): string =>
  `dalbo: from moon's cache, ${cacheText(cache)}`;

/** What a run's state says: how it ended, or that it never did. */
const stateText = (run: RunSummary): string => {
  if (run.state === "running") {
    return `running now (pid ${String(run.pid)})`;
  }
  if (run.state === "aborted") {
    return `aborted: pid ${String(run.pid)} is gone, and the run never ended`;
  }
  if (run.state === "unfinished") {
    return `unfinished: on ${run.machine}, so whether it's still going can't be told from here`;
  }
  const error = run.error === null ? "" : ` (${run.error})`;
  const recorded = run.complete
    ? ""
    : `, ${String(run.recorded)} of ${String(run.expected)} task runs in the store`;
  return `${run.state}${error}${recorded}`;
};

/** `dalbo runs`: one line per run, newest first, then what's wrong with it, if anything. */
export const renderRuns = (runs: readonly RunSummary[]): string => {
  if (runs.length === 0) {
    return "dalbo: no runs yet; dalbo all records each run it begins";
  }
  return runs
    .map((run) => {
      const missing =
        run.missingResults === 0 ? "" : `, ${String(run.missingResults)} checks left no result`;
      const saved = savedText(run.cached, run.savedMs);
      return `${run.at}  ${run.owner}  ${short(run.commit)}  ${run.worktree}\n    ${stateText(run)}${missing}; cache ${String(run.cached)} of ${String(run.recorded)}${saved}`;
    })
    .join("\n");
};

/** `dalbo smells`: each project's smells from its latest measured lint run, worst first by rule. */
export const renderSmells = (projects: readonly ProjectSmells[]): string => {
  if (projects.length === 0) {
    return "dalbo: no smells measured yet; a lint run measures them";
  }
  return projects
    .map((project) => {
      const header = `${project.project} (${short(project.commit)}, ${project.at}): ${String(project.smells.length)} smells`;
      const lines = project.smells.map((smell) => {
        const where = smell.line === null ? smell.file : `${smell.file}:${String(smell.line)}`;
        return `  ${smell.rule}  ${where}  ${smell.value === null ? "" : String(smell.value)}`.trimEnd();
      });
      return [header, ...lines].join("\n");
    })
    .join("\n");
};
