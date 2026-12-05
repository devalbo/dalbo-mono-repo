import { describe, expect, it } from "vitest";
import { buildReport, checked, sinceOf } from "../../../src/commands/report.ts";
import type { ReportName } from "../../../src/reports/schema.ts";
import { worst } from "../../../src/reports/status.ts";
import { as, dataOf } from "../../helpers/coord.ts";
import { REPO } from "../../helpers/coordFacts.ts";
import { runEndedFact, runStartedFact, taskRunFact } from "../../helpers/factStoreContract.ts";
import { factId } from "../../../src/facts/store.ts";
import { REPORT_NOW, reportContext, reportOf } from "../../helpers/reports.ts";

const report = async <N extends ReportName>(
  name: N,
  facts?: Parameters<typeof reportContext>[0],
  more: { since?: string; project?: string; repo?: string } = {},
) => {
  const { ctx } = await reportContext(facts);
  return reportOf(
    name,
    dataOf(
      await buildReport(ctx, "/repo", as(), {
        name,
        since: more.since,
        project: more.project,
        repo: more.repo,
      }),
    ),
  );
};

describe("sinceOf", () => {
  it("reads minutes, hours, days, or a date; and falls back without one", () => {
    expect(sinceOf("30m", 3_600_000, null)).toEqual({ success: true, data: 1_800_000 });
    expect(sinceOf("1h", 3_600_000, null)).toEqual({ success: true, data: 0 });
    expect(sinceOf("1d", 86_400_000, null)).toEqual({ success: true, data: 0 });
    expect(sinceOf("2026-12-01T00:00:00Z", 0, null)).toEqual({
      success: true,
      data: Date.parse("2026-12-01T00:00:00Z"),
    });
    expect(sinceOf(undefined, 0, 5)).toEqual({ success: true, data: 5 });
    expect(sinceOf("lately", 0, null)).toMatchObject({ error: { code: "SINCE_INVALID" } });
  });
});

describe("buildReport", () => {
  it("refuses an unknown report, a bad window, or a store it can't open", async () => {
    const { ctx } = await reportContext([]);
    const ask = { since: undefined, project: undefined };
    expect(await buildReport(ctx, "/repo", as(), { ...ask, name: "weather" })).toMatchObject({
      error: { code: "REPORT_UNKNOWN" },
    });
    expect(
      await buildReport(ctx, "/repo", as(), { ...ask, name: "runs", since: "x" }),
    ).toMatchObject({
      error: { code: "SINCE_INVALID" },
    });
    expect(await buildReport(ctx, "/nowhere", as(), { ...ask, name: "runs" })).toMatchObject({
      error: { code: "ROOT_NOT_FOUND" },
    });
  });

  it("throws when a builder breaks its contract, rather than hand a chart a wrong shape", () => {
    expect(() => checked("runs", { report: "runs", version: 1 })).toThrow();
  });
});

describe("the status report", () => {
  it("is idle with nothing in the store", async () => {
    const status = await report("status", []);
    expect(status.data).toMatchObject({
      level: "idle",
      runs: { level: "idle", last: null, running: [], aborted: 0 },
      slots: { level: "idle", resources: [] },
      handOffs: { level: "idle" },
    });
  });

  it("is ok after a passed run, and bad after a failed one, with its duration", async () => {
    const start = runStartedFact();
    const passed = await report("status", [
      start,
      runEndedFact({ at: "2026-12-03T09:59:30.000Z" }),
    ]);
    expect(passed.data.runs).toMatchObject({
      level: "ok",
      last: { state: "passed", durationMs: 30_000 },
    });
    const failed = await report("status", [start, runEndedFact({ outcome: "failed" })]);
    expect(failed.data.level).toBe("bad");
  });
});

const AT = "2026-12-03T10:00:00.000Z";
const HELD = {
  type: "claim",
  resource: "deploy",
  holder: "a",
  machine: "box",
  pid: null,
  expires: null,
  waited: null,
  note: null,
  at: AT,
} as const;
const HANDED = {
  type: "handOff",
  repo: REPO,
  branch: "b",
  head: "h",
  risk: "low",
  slice: null,
  note: null,
  check: "docs-only",
  words: null,
  tests: null,
  mergeNote: null,
  at: AT,
} as const;
const CHANGES = {
  type: "verdict",
  handOff: factId(HANDED),
  commit: "h",
  verdict: "changes-requested",
  note: null,
  at: "2026-12-03T10:01:00.000Z",
} as const;
const ADDED = {
  type: "slice",
  repo: REPO,
  slice: "slice-001",
  name: "x",
  parent: null,
  plan: null,
  at: AT,
} as const;
const PLANNED = {
  type: "sliceUpdate",
  repo: REPO,
  slice: "slice-002",
  state: "planned",
  owner: null,
  note: null,
  at: AT,
} as const;

describe("the status report: sections", () => {
  it("warns about a run unfinished elsewhere", async () => {
    const status = await report("status", [runStartedFact({ machine: "far" })]);
    expect(status.data.runs.level).toBe("warn");
  });

  it("is ok with slots held and no one waiting", async () => {
    const status = await report("status", [HELD]);
    expect(status.data.slots).toMatchObject({
      level: "ok",
      resources: [{ resource: "deploy", held: 1 }],
    });
  });

  it("counts hand-offs with changes requested", async () => {
    const status = await report("status", [HANDED, CHANGES]);
    expect(status.data.handOffs).toEqual({ level: "warn", waiting: 0, changesRequested: 1 });
  });

  it("counts slices by state, one with none as unset", async () => {
    const status = await report("status", [ADDED, PLANNED]);
    expect(status.data.slices.byState).toEqual([
      { state: "planned", count: 1 },
      { state: "unset", count: 1 },
    ]);
  });

  it("takes the most severe level", () => {
    expect(worst([])).toBe("idle");
    expect(worst(["ok", "bad", "warn"])).toBe("bad");
  });
});

describe("the history reports", () => {
  it("charts runs oldest first, a run's cache share and duration, gaps as null", async () => {
    const runs = await report("runs");
    expect(runs.data.runs.map((run) => run.state)).toEqual(["running", "aborted", "passed"]);
    expect(runs.data.outcomes).toEqual([
      { state: "aborted", count: 1 },
      { state: "passed", count: 1 },
      { state: "running", count: 1 },
    ]);
    const [durations, share] = runs.data.series;
    expect(durations?.points.map((point) => point.y)).toEqual([40_000, null, null]);
    expect(share?.points.map((point) => point.y)).toEqual([0.5, null, null]);
    expect((await report("runs", undefined, { since: "2m" })).data.runs).toHaveLength(1);
  });
});

/** A lint run in a project. */
const lint = (project: string) => taskRunFact({ project, task: "lint" });

describe("the history reports: tasks", () => {
  it("gives each task's real times, slowest first, cache hits apart, and filters by project", async () => {
    const other = taskRunFact({
      project: "web",
      task: "lint",
      ms: 100,
      at: "2026-12-03T10:00:00.000Z",
    });
    const tasks = await report("tasks", [
      ...(await import("../../helpers/reports.ts")).RICH_FACTS,
      other,
    ]);
    expect(tasks.data.tasks.map((task) => [`${task.project}:${task.task}`, task.medianMs])).toEqual(
      [
        ["dalbo:lint", 8000],
        ["web:lint", 100],
        ["dalbo:coverage", null],
      ],
    );
    expect(tasks.data.tasks[2]).toMatchObject({ runs: 0, cached: 1, lastMs: null });
    expect((await report("tasks", undefined, { project: "web" })).data.tasks).toEqual([]);
  });

  it("breaks ties in time by name", async () => {
    const tied = await report("tasks", [
      taskRunFact({ project: "b", ms: 5 }),
      taskRunFact({ project: "a", ms: 5 }),
    ]);
    expect(tied.data.tasks.map((task) => task.project)).toEqual(["a", "b"]);
  });
});

describe("the history reports: smells", () => {
  it("gives each project's latest smells by rule, and their trend", async () => {
    const smells = await report("smells");
    expect(smells.data.projects).toEqual([
      {
        project: "dalbo",
        latest: 2,
        byRule: [
          { rule: "eslint(complexity)", count: 1 },
          { rule: "eslint(max-params)", count: 1 },
        ],
        trend: { name: "smells", unit: "count", points: [{ x: "2026-12-03T09:59:10.000Z", y: 2 }] },
      },
    ]);
    expect(REPORT_NOW).toBeGreaterThan(0);
  });

  it("orders projects with as many smells by name, and leaves out counts of runs not there", async () => {
    const tied = await report("smells", [
      lint("b"),
      lint("a"),
      { type: "taskCount", taskRun: factId(lint("b")), counter: "smells", value: 0 },
      { type: "taskCount", taskRun: factId(lint("a")), counter: "smells", value: 0 },
      { type: "taskCount", taskRun: "not-synced-yet", counter: "smells", value: 9 },
    ]);
    expect(tied.data.projects.map((project) => project.project)).toEqual(["a", "b"]);
  });
});
