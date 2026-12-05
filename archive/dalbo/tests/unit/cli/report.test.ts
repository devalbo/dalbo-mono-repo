import { describe, expect, it } from "vitest";
import { renderReport, sparkline, table } from "../../../src/cli/renderReport.ts";
import { runCli } from "../../../src/cli/main.ts";
import { jsonSchemaOf } from "../../../src/reports/schema.ts";
import { reportContext } from "../../helpers/reports.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { COORD_FACTS } from "../../helpers/coordFacts.ts";

describe("dalbo status and dalbo report", () => {
  it("shows the status at a glance", async () => {
    const fake = await reportContext();
    expect(await runCli(fake.ctx, ["status"], "/repo")).toBe(0);
    const runningLine = fake.printed
      .at(-1)
      ?.split("\n")
      .find((line) => line.includes("running:"));
    const runningId = runningLine?.split("(")[1]?.slice(0, 8) ?? "";
    expect(fake.printed.at(-1)).toBe(
      [
        "✗ dalbo status: store /home/me/.local/share/dalbo/0123456789ab (sqlite, repo 0123456789ab)",
        "✗ runs      last aborted by repo, - (2026-12-03T10:01:00.000Z); 1 running; 1 aborted",
        `              running: repo for 1m 0s (${runningId})`,
        "! slots     run 1/2 +1 waiting",
        "! handoffs  1 waiting for review, 0 with changes requested",
        "  slices    building 1",
        "  agents    clanker-1 -, clanker-c7 building",
        "  unacked   clanker-c7 1",
        "✓ merges    0 to land, 0 unfinished; last passed",
        "✓ beliefs   2 held, 1 assumed, 0 with a dependency moved",
      ].join("\n"),
    );
  });

  it("says when TEST_DALBO_STORE_DIR gave the store, which has no repo id", async () => {
    const fake = fakeContext({ files: workspaceFiles(), testStoreDir: "/tmp/store" });
    expect(await runCli(fake.ctx, ["status"], "/repo")).toBe(0);
    expect(fake.printed.at(-1)?.split("\n")[0]).toMatch(
      /dalbo status: store \/tmp\/store \(sqlite, given by TEST_DALBO_STORE_DIR\)$/u,
    );
  });

  it("prints a report as JSON, or its contract as JSON Schema", async () => {
    const fake = await reportContext();
    expect(await runCli(fake.ctx, ["report", "runs", "--json"], "/repo")).toBe(0);
    expect(JSON.parse(fake.printed.at(-1) ?? "")).toMatchObject({ report: "runs", version: 1 });
    expect(await runCli(fake.ctx, ["report", "schema", "tasks"], "/repo")).toBe(0);
    expect(JSON.parse(fake.printed.at(-1) ?? "")).toEqual(jsonSchemaOf("tasks"));
    expect(await runCli(fake.ctx, ["report", "schema", "weather"], "/repo")).toBe(2);
    expect(await runCli(fake.ctx, ["report", "weather"], "/repo")).toBe(2);
  });
});

describe("dalbo report, for the terminal", () => {
  it("renders every report for the terminal", async () => {
    const fake = await reportContext();
    for (const name of ["runs", "tasks", "smells"]) {
      expect(await runCli(fake.ctx, ["report", name], "/repo")).toBe(0);
    }
    const [runs, tasks, smells] = fake.printed.slice(-3);
    expect(runs).toContain("duration            ▁");
    expect(runs).toContain("saved by the cache  ▁");
    expect(tasks?.split("\n")[1]).toBe("dalbo:lint      1     0       8s      8s   8s    ▁");
    expect(smells?.split("\n")[1]).toBe(
      "dalbo    2       ▁      eslint(complexity) 1, eslint(max-params) 1",
    );
  });

  it("shows an empty status and empty reports plainly", async () => {
    const fake = await reportContext([]);
    await runCli(fake.ctx, ["status"], "/repo");
    expect(fake.printed.at(-1)).toContain("· runs      no runs yet; 0 running; 0 aborted");
    expect(fake.printed.at(-1)).toContain("· slots     none defined");
    expect(fake.printed.at(-1)).toContain("  slices    none");
    const held = await reportContext([
      {
        type: "claim",
        resource: "deploy",
        holder: "a",
        machine: "box",
        pid: null,
        expires: null,
        waited: null,
        note: null,
        at: "2026-12-03T10:00:00.000Z",
      },
    ]);
    await runCli(held.ctx, ["status"], "/repo");
    expect(held.printed.at(-1)).toContain("✓ slots     deploy 1/1\n");
    await runCli(fake.ctx, ["report", "runs"], "/repo");
    expect(fake.printed.at(-1)).toBe(
      "duration            no data\ncache share         no data\nsaved by the cache  no data\noutcomes: none",
    );
  });
});

/** A series of these values. */
const series = (ys: readonly (number | null)[]) => ({
  name: "s",
  unit: "ms" as const,
  points: ys.map((y, index) => ({ x: String(index), y })),
});

describe("sparkline and table", () => {
  it("draws low to high, a gap for null, flat as the lowest bar, and only the last points", () => {
    expect(sparkline(series([0, 7, null, 14]))).toBe("▁▅ █");
    expect(sparkline(series([5, 5]))).toBe("▁▁");
    expect(sparkline(series([1, 2, 3]), 2)).toBe("▁█");
    expect(sparkline(series([]))).toBe("no data");
  });

  it("pads columns to their widest cell", () => {
    expect(
      table([
        ["a", "bb"],
        ["ccc", "d"],
      ]),
    ).toBe("a    bb\nccc  d");
  });

  it("renders a report object it's handed", () => {
    expect(
      renderReport({
        report: "smells",
        version: 1,
        generatedAt: "t",
        since: null,
        repo: null,
        data: { projects: [] },
      }),
    ).toBe("project  smells  trend  worst rules");
  });
});

describe("dalbo report agents and beliefs", () => {
  it("renders the agents and the beliefs, and says when there are none", async () => {
    const fake = await reportContext();
    expect(await runCli(fake.ctx, ["report", "agents"], "/repo")).toBe(0);
    expect(fake.printed.at(-1)).toMatch(/^agent\s+state\s+for/u);
    expect(fake.printed.at(-1)).toMatch(/clanker-c7\s+building\s+5m/u);
    expect(await runCli(fake.ctx, ["report", "beliefs"], "/repo")).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      [
        "newest 2026-12-03T10:00:00.000Z; assumed 1, verified 1",
        "",
        "# clanker-1",
        "coordinates the work and keeps the board · areas: packages/dalbo, docs/ · roles: coordinator",
        "",
        "## Current status",
        "- deps are installed *(assumed, 2026-12-03T09:00:00.000Z)* `deps`",
        "    checked: not said",
        "    rests on: nothing named",
        "    since: 3 runs (last unfinished) · 1 merge · 1 hand-off · 1 agent change · related: dev-server set at 2026-12-03T10:00:00.000Z · 65m 0s",
        "- the dev server is up on :4321 *(verified, 2026-12-03T10:00:00.000Z)* `dev-server`",
        "    checked: curl -sI localhost:4321 → 200; seen: pid 4242",
        "    rests on: branch:feature@f1, slot:port:4321, belief:deps",
        "    since: 2 runs (last unfinished) · 1 merge · 5m 0s",
      ].join("\n"),
    );
    const empty = await reportContext([]);
    await runCli(empty.ctx, ["report", "agents"], "/repo");
    expect(empty.printed.at(-1)).toBe("no agents yet");
    await runCli(empty.ctx, ["report", "beliefs"], "/repo");
    expect(empty.printed.at(-1)).toBe("no beliefs recorded");
  });

  it("titles beliefs with no section as Other", async () => {
    const fake = await reportContext([{ ...COORD_FACTS.belief, section: null }]);
    await runCli(fake.ctx, ["report", "beliefs"], "/repo");
    expect(fake.printed.at(-1)).toContain("## Other");
  });
});

describe("dalbo report trace", () => {
  it("lists each event on a line, and says when there are none", async () => {
    const fake = await reportContext();
    expect(await runCli(fake.ctx, ["report", "trace", "--agent", "clanker-c8"], "/repo")).toBe(0);
    expect(fake.printed.at(-1)).toMatch(
      /^2026-12-03T10:00:00\.000Z\s+waiting\s+clanker-c8\n1 events, 0 links;/u,
    );
    const empty = await reportContext([]);
    await runCli(empty.ctx, ["report", "trace"], "/repo");
    expect(empty.printed.at(-1)).toBe("no events");
  });
});
