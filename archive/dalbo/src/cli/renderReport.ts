import { duration } from "../commands/merge/record.ts";
import type { AnyReport, Level, ReportData, Series } from "../reports/schema.ts";
import { shortId } from "./renderCoord.ts";
import { areasText } from "./renderAreas.ts";
import { agentsText, beliefsText, mergesText, roadmapText, traceText } from "./renderTeam.ts";

const BARS = "▁▂▃▄▅▆▇█";

/** A series as a line of bars, its last `width` points: low to high, a gap where y is null. */
export const sparkline = (series: Series, width = 24): string => {
  const ys = series.points.slice(-width).map((point) => point.y);
  const values = ys.filter((y) => y !== null);
  if (values.length === 0) {
    return "no data";
  }
  const low = Math.min(...values);
  const span = Math.max(...values) - low;
  return ys
    .map((y) => {
      if (y === null) {
        return " ";
      }
      const step = span === 0 ? 0 : Math.round(((y - low) / span) * (BARS.length - 1));
      return BARS.charAt(step);
    })
    .join("");
};

/** Rows as columns, each padded to its widest cell. */
export const table = (rows: readonly (readonly string[])[]): string => {
  const widths = rows.reduce<number[]>(
    (most, row) => row.map((cell, index) => Math.max(most[index] ?? 0, cell.length)),
    [],
  );
  return rows
    .map((row) =>
      row
        .map((cell, index) => cell.padEnd(Math.max(0, ...widths.slice(index, index + 1))))
        .join("  ")
        .trimEnd(),
    )
    .join("\n");
};

const MARK: Readonly<Record<Level, string>> = { ok: "✓", warn: "!", bad: "✗", idle: "·" };
const msText = (ms: number | null): string => (ms === null ? "-" : duration(ms));

const statusText = (data: ReportData<"status">): string => {
  const { runs, slots, handOffs } = data;
  const last =
    runs.last === null
      ? "no runs yet"
      : `last ${runs.last.state} by ${runs.last.owner}, ${msText(runs.last.durationMs)} (${runs.last.at})`;
  const lines = [
    `${MARK[data.level]} dalbo status: store ${data.store.folder} (${data.store.kind}${data.store.repoId === null ? ", given by TEST_DALBO_STORE_DIR" : `, repo ${data.store.repoId}`})`,
    `${MARK[runs.level]} runs      ${last}; ${String(runs.running.length)} running; ${String(runs.aborted)} aborted`,
    ...runs.running.map(
      (run) =>
        `              running: ${run.owner} for ${msText(run.elapsedMs)} (${shortId(run.id)})`,
    ),
    `${MARK[slots.level]} slots     ${slots.resources.length === 0 ? "none defined" : slots.resources.map((each) => `${each.resource} ${String(each.held)}/${String(each.slots)}${each.waiting > 0 ? ` +${String(each.waiting)} waiting` : ""}`).join(", ")}`,
    `${MARK[handOffs.level]} handoffs  ${String(handOffs.waiting)} waiting for review, ${String(handOffs.changesRequested)} with changes requested`,
    `  slices    ${data.slices.byState.map((each) => `${each.state} ${String(each.count)}`).join(", ") || "none"}`,
    `  agents    ${data.agents.map((each) => `${each.agent} ${each.state ?? "-"}`).join(", ") || "none"}`,
    `  unacked   ${data.unacked.map((each) => `${each.agent} ${String(each.count)}`).join(", ") || "none"}`,
    `${MARK[data.merges.level]} merges    ${String(data.merges.toLand)} to land, ${String(data.merges.unfinished)} unfinished; last ${data.merges.last ?? "none"}`,
    `${MARK[data.beliefs.level]} beliefs   ${String(data.beliefs.count)} held, ${String(data.beliefs.unsure)} assumed, ${String(data.beliefs.moved)} with a dependency moved`,
  ];
  return lines.join("\n");
};

const runsText = (data: ReportData<"runs">): string => {
  const head = data.series.map((series) => `${series.name.padEnd(19)} ${sparkline(series)}`);
  const rows = data.runs
    .slice(0, 15)
    .map((run) => [
      run.at,
      run.owner,
      run.state,
      msText(run.durationMs),
      `${String(run.cached)}/${String(run.tasks)} cached`,
      run.complete ? "" : "incomplete",
    ]);
  const outcomes = data.outcomes.map((each) => `${each.state} ${String(each.count)}`).join(", ");
  return [...head, `outcomes: ${outcomes || "none"}`, "", table(rows)].join("\n").trimEnd();
};

const tasksText = (data: ReportData<"tasks">): string =>
  table([
    ["task", "runs", "cached", "median", "p95", "last", "trend"],
    ...data.tasks.map((task) => [
      `${task.project}:${task.task}`,
      String(task.runs),
      String(task.cached),
      msText(task.medianMs),
      msText(task.p95Ms),
      msText(task.lastMs),
      sparkline(task.trend, 16),
    ]),
  ]);

const smellsText = (data: ReportData<"smells">): string =>
  table([
    ["project", "smells", "trend", "worst rules"],
    ...data.projects.map((project) => [
      project.project,
      String(project.latest),
      sparkline(project.trend, 16),
      project.byRule
        .slice(0, 3)
        .map((each) => `${each.rule} ${String(each.count)}`)
        .join(", "),
    ]),
  ]);

/** A report for the terminal. */
export const renderReport = (report: AnyReport): string => {
  if (report.report === "status") {
    return statusText(report.data);
  }
  if (report.report === "runs") {
    return runsText(report.data);
  }
  if (report.report === "agents") {
    return agentsText(report.data);
  }
  if (report.report === "beliefs") {
    return beliefsText(report.data);
  }
  if (report.report === "merges") {
    return mergesText(report.data);
  }
  if (report.report === "roadmap") {
    return roadmapText(report.data);
  }
  if (report.report === "areas") {
    return areasText(report.data);
  }
  if (report.report === "trace") {
    return traceText(report.data);
  }
  return report.report === "tasks" ? tasksText(report.data) : smellsText(report.data);
};
