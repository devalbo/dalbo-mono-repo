import { describe, expect, it } from "vitest";
import { renderReport } from "../../../src/cli/renderReport.ts";
import { runCli } from "../../../src/cli/main.ts";
import { buildReport } from "../../../src/commands/report.ts";
import { nextOf, nextSlice, roadmapOf } from "../../../src/commands/roadmap.ts";
import type { SliceView } from "../../../src/commands/slices.ts";
import { as, coordContext, dataOf, HERE } from "../../helpers/coord.ts";
import { reportOf } from "../../helpers/reports.ts";

/** A slice view, open and ready unless told otherwise. */
const view = (slice: string, more: Partial<SliceView> = {}): SliceView => ({
  slice,
  name: slice,
  parent: null,
  plan: null,
  state: "planned",
  owner: null,
  note: null,
  waitsOn: [],
  blockedBy: [],
  blocks: [],
  children: [],
  ready: true,
  affects: [],
  place: null,
  at: "2026-12-03T10:00:00.000Z",
  ...more,
});

describe("roadmapOf", () => {
  it("puts placed slices first in their order, then the rest after what they wait on, by number", () => {
    const views = [
      view("slice-001", { waitsOn: ["slice-003"], ready: false, blockedBy: ["slice-003"] }),
      view("slice-002", { place: 2 }),
      view("slice-003", { children: ["slice-003a"] }),
      view("slice-003a"),
      view("slice-004", { place: 1 }),
      view("slice-005", { state: "completed" }),
    ];
    expect(
      roadmapOf(views).map((entry) => [entry.position, entry.view.slice, entry.placed]),
    ).toEqual([
      [1, "slice-004", true],
      [2, "slice-002", true],
      [3, "slice-003a", false],
      [4, "slice-003", false],
      [5, "slice-001", false],
    ]);
  });

  it("falls back to number order for a loop an old store might hold", () => {
    const views = [
      view("slice-001", { waitsOn: ["slice-002"] }),
      view("slice-002", { waitsOn: ["slice-001"] }),
    ];
    expect(roadmapOf(views).map((entry) => entry.view.slice)).toEqual(["slice-001", "slice-002"]);
  });
});

describe("nextOf", () => {
  const roadmap = roadmapOf([
    view("slice-001", { ready: false, blockedBy: ["x"] }),
    view("slice-002", { owner: "clanker-c7" }),
    view("slice-003"),
    view("slice-004", { owner: "clanker-d1" }),
  ]);

  it("gives the first ready slice, or an agent's own, else one nobody has", () => {
    expect(nextOf(roadmap)?.view.slice).toBe("slice-002");
    expect(nextOf(roadmap, "clanker-d1")?.view.slice).toBe("slice-004");
    expect(nextOf(roadmap, "clanker-9")?.view.slice).toBe("slice-003");
    expect(nextOf([])).toBeUndefined();
  });
});

/** What `dalbo report roadmap` is asked: the whole roadmap, or an agent's slices on it. */
const ask = (agent?: string) => ({
  name: "roadmap",
  since: undefined,
  project: undefined,
  repo: undefined,
  agent,
});

describe("dalbo next", () => {
  it("prints the next slice, or why there's none", async () => {
    const fake = coordContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    const ONE = ["--author", "clanker-1"];
    expect(await run(["next"])).toBe(0);
    expect(fake.printed.at(-1)).toBe("dalbo: nothing on the roadmap");
    await run(["slice", "add", "--name", "base", ...ONE]);
    await run(["slice", "add", "--name", "top", ...ONE]);
    await run(["slice", "link", "slice-002", "--waits-on", "slice-001", ...ONE]);
    await run(["slice", "assign", "slice-001", "clanker-c7", ...ONE]);
    expect(await run(["next"])).toBe(0);
    expect(fake.printed.at(-1)).toBe("1.  slice-001  ready  clanker-c7  base");
    expect(await run(["next", "--agent", "clanker-d1"])).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      "dalbo: nothing ready; 2 on the roadmap, each blocked or someone else's",
    );
    expect(dataOf(await nextSlice(fake.ctx, HERE, as(), "clanker-c7")).next?.view.slice).toBe(
      "slice-001",
    );
    expect(await runCli(fake.ctx, ["next"], "/nowhere")).toBe(2);
  });
});

describe("the roadmap report", () => {
  it("reports the roadmap: what's next, the counts, and each slice", async () => {
    const fake = coordContext();
    const ONE = ["--author", "clanker-1"];
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    const empty = reportOf("roadmap", dataOf(await buildReport(fake.ctx, HERE, as(), ask())));
    expect(renderReport(empty)).toBe("nothing on the roadmap");
    await run(["slice", "add", "--name", "base", ...ONE]);
    await run(["slice", "add", "--name", "top", ...ONE]);
    await run(["slice", "link", "slice-002", "--waits-on", "slice-001", ...ONE]);
    await run(["slice", "place", "slice-002", ...ONE]);
    const report = reportOf("roadmap", dataOf(await buildReport(fake.ctx, HERE, as(), ask())));
    expect(report.data).toMatchObject({
      next: "slice-001",
      counts: { open: 2, ready: 1, blocked: 1 },
      slices: [
        { position: 1, slice: "slice-002", placed: true, ready: false, blockedBy: ["slice-001"] },
        { position: 2, slice: "slice-001", placed: false, ready: true },
      ],
    });
    expect(renderReport(report)).toContain("next: slice-001; 1 ready, 1 blocked");
    expect(renderReport(report)).toMatch(/2\.\s+slice-001\s+ready\s+unassigned\s+inferred\s+base/u);
    const nobody = reportOf(
      "roadmap",
      dataOf(await buildReport(fake.ctx, HERE, as(), ask("clanker-9"))),
    );
    expect(nobody.data).toMatchObject({ next: "slice-001", counts: { open: 0 }, slices: [] });
    await run(["slice", "set", "slice-001", "--state", "dropped", ...ONE]);
    const stuck = reportOf("roadmap", dataOf(await buildReport(fake.ctx, HERE, as(), ask())));
    expect(renderReport(stuck)).toContain("next: nothing ready; 0 ready, 1 blocked");
    await run(["slice", "set", "slice-009", "--state", "planned", ...ONE]);
    const unnamed = reportOf("roadmap", dataOf(await buildReport(fake.ctx, HERE, as(), ask())));
    expect(renderReport(unnamed)).toContain("(not added)");
  });
});
