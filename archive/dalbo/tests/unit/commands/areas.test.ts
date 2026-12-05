import { describe, expect, it } from "vitest";
import { renderReport } from "../../../src/cli/renderReport.ts";
import { runCli } from "../../../src/cli/main.ts";
import {
  type AreaView,
  areaOfPath,
  areaOfProject,
  listAreas,
  projectRootsOf,
  setArea,
} from "../../../src/commands/areas.ts";
import { inStore } from "../../../src/commands/facts.ts";
import { factId } from "../../../src/facts/store.ts";
import { buildReport } from "../../../src/commands/report.ts";
import { defineSlice, linkSlice } from "../../../src/commands/sliceWrites.ts";
import { as, clankersContext, coordContext, dataOf, HERE } from "../../helpers/coord.ts";
import { COORD_FACTS } from "../../helpers/coordFacts.ts";
import { smellFact, taskCountFact, taskRunFact } from "../../helpers/factStoreContract.ts";
import { moonProjects } from "../../helpers/moon.ts";
import { RICH_FACTS, reportContext, reportOf } from "../../helpers/reports.ts";

const ME = as("clanker-1");

const area = (name: string, more: Partial<AreaView> = {}): AreaView => ({
  area: name,
  projects: [],
  paths: [],
  principal: null,
  concerned: [],
  note: null,
  ...more,
});

describe("areas of code: drawing them", () => {
  it("keeps each area's latest drawing, its principal, and the clankers whose profiles name it", async () => {
    const { ctx } = await clankersContext();
    dataOf(await setArea(ctx, HERE, ME, { area: "dalbo", projects: ["dalbo"], paths: [] }));
    const given = {
      area: "dalbo",
      projects: ["dalbo"],
      paths: ["docs"],
      principal: "clanker-1",
      note: "the tool",
    };
    dataOf(await setArea(ctx, HERE, ME, given));
    dataOf(await setArea(ctx, HERE, ME, { area: "docs", projects: [], paths: ["docs/"] }));
    expect(dataOf(await listAreas(ctx, HERE, as()))).toEqual([
      area("dalbo", {
        projects: ["dalbo"],
        paths: ["docs/"],
        principal: "clanker-1",
        note: "the tool",
      }),
      area("docs", { paths: ["docs/"] }),
    ]);
    expect(await listAreas(ctx, "/nowhere", as())).toMatchObject({ success: false });
  });

  it("lists as concerned the clankers whose profile names the area", async () => {
    const { ctx } = coordContext();
    const older = { ...COORD_FACTS.profile, areas: "web", at: "2026-12-03T08:00:00.000Z" };
    const profile = { ...COORD_FACTS.profile, areas: "dalbo docs" };
    await inStore(ctx, HERE, { kind: "sqlite", author: "x" }, (store) =>
      store.write([older, profile]),
    );
    dataOf(await setArea(ctx, HERE, ME, { area: "dalbo", projects: ["dalbo"], paths: [] }));
    expect(dataOf(await listAreas(ctx, HERE, as()))[0]?.concerned).toEqual(["clanker-1"]);
  });

  it("refuses an area of nothing, and a principal with no profile", async () => {
    const { ctx } = coordContext();
    expect(await setArea(ctx, HERE, ME, { area: "x", projects: [], paths: [] })).toMatchObject({
      error: { code: "AREA_INVALID", message: "area x: give it a --project or a --path" },
    });
    const given = { area: "x", projects: ["x"], paths: [], principal: "clanker-9" };
    expect(await setArea(ctx, HERE, ME, given)).toMatchObject({
      error: { code: "PROFILE_REQUIRED" },
    });
  });
});

describe("areas of code: what belongs where", () => {
  const roots = new Map([
    ["dalbo", "packages/dalbo/"],
    ["site", "apps/site/"],
    ["root", "./"],
  ]);
  const areas = [
    area("dalbo", { projects: ["dalbo"] }),
    area("dalbo-docs", { paths: ["packages/dalbo/docs/"] }),
    area("everything", { projects: ["root"] }),
  ];

  it("gives a path the most specific area that holds it", () => {
    expect(areaOfPath(areas, roots, "packages/dalbo/src/a.ts")).toBe("dalbo");
    expect(areaOfPath(areas, roots, "packages/dalbo/docs/usage.md")).toBe("dalbo-docs");
    expect(areaOfPath(areas, roots, "README.md")).toBe("everything");
    expect(areaOfPath([area("dalbo", { projects: ["dalbo"] })], roots, "README.md")).toBeNull();
  });

  it("gives a project the area that names it, or the one that holds its folder", () => {
    expect(areaOfProject(areas, roots, "dalbo")).toBe("dalbo");
    expect(areaOfProject([area("apps", { paths: ["apps/"] })], roots, "site")).toBe("apps");
    expect(areaOfProject([area("x", { paths: ["x/"] })], new Map(), "x")).toBe("x");
    expect(areaOfPath([area("gone", { projects: ["gone"] })], roots, "gone/a.ts")).toBeNull();
  });

  it("reads each project's folder from moon, relative to the repo", async () => {
    const script = moonProjects({ dalbo: "/repo/packages/dalbo", top: "/repo" });
    const { ctx } = coordContext({ script });
    expect([...(await projectRootsOf(ctx, "/outside"))]).toHaveLength(2);
    expect([...(await projectRootsOf(ctx, HERE))]).toEqual([
      ["dalbo", "packages/dalbo/"],
      ["top", "./"],
    ]);
  });
});

describe("what a slice affects is an area", () => {
  it("refuses an area not drawn, and takes one that is", async () => {
    const { ctx } = coordContext();
    dataOf(await defineSlice(ctx, HERE, ME, { name: "n" }));
    const link = { slice: "slice-001", kind: "affects" as const, target: "web", remove: false };
    expect(await linkSlice(ctx, HERE, ME, link)).toMatchObject({
      error: {
        code: "AREA_NOT_FOUND",
        message: "no area web in this repo: draw it first (dalbo area set web …)",
      },
    });
    dataOf(await setArea(ctx, HERE, ME, { area: "web", projects: [], paths: ["apps/"] }));
    dataOf(await linkSlice(ctx, HERE, ME, link));
  });
});

describe("the areas report", () => {
  it("gives each area's principal, open slices, task runs and smells, and what falls outside", async () => {
    const affects = {
      ...COORD_FACTS.sliceLink,
      slice: "slice-283",
      kind: "affects" as const,
      target: "dalbo",
    };
    const { ctx } = await reportContext([
      COORD_FACTS.area,
      COORD_FACTS.slice,
      affects,
      ...RICH_FACTS.filter((fact) => fact.type !== "area"),
    ]);
    const ask = { name: "areas", since: undefined, project: undefined, repo: undefined };
    const report = reportOf("areas", dataOf(await buildReport(ctx, "/repo", as(), ask)));
    expect(report.data.areas).toMatchObject([
      { area: "dalbo", principal: "clanker-1", slices: ["slice-283"], taskRuns: 2, smells: 2 },
    ]);
    expect(report.data.outside).toEqual({ taskRuns: 0, failed: 0, medianMs: null, smells: 0 });
    expect(renderReport(report)).toMatch(/dalbo\s+clanker-1\s+slice-283\s+2\s+0\s+\S+\s+2/u);
    expect(renderReport(report)).toMatch(/\(no area\)\s+-\s+-\s+0\s+0\s+-\s+0/u);
  });

  it("counts what's in no area outside, and an area with nothing yet as empty", async () => {
    const orphan = taskRunFact({ project: "orphan", task: "lint", status: "failed" });
    const { ctx } = await reportContext([
      { ...COORD_FACTS.area, area: "docs", projects: null, paths: "docs/" },
      orphan,
      taskCountFact({ taskRun: factId(orphan), counter: "smells", value: 1 }),
      smellFact({ taskRun: factId(orphan) }),
    ]);
    const ask = { name: "areas", since: undefined, project: undefined, repo: undefined };
    const report = reportOf("areas", dataOf(await buildReport(ctx, "/repo", as(), ask)));
    expect(report.data.areas).toMatchObject([
      { area: "docs", taskRuns: 0, medianMs: null, smells: 0, slices: [] },
    ]);
    expect(report.data.outside).toMatchObject({ taskRuns: 1, failed: 1, smells: 1 });
  });
});

describe("dalbo area and areas", () => {
  it("draws an area, and lists them, or as JSON", async () => {
    const fake = await clankersContext();
    const run = (line: readonly string[]) => runCli(fake.ctx, line, HERE);
    const ONE = ["--author", "clanker-1"];
    expect(await run(["areas"])).toBe(0);
    expect(fake.printed.at(-1)).toBe(
      "dalbo: no areas yet (dalbo area set <name> --project … --path …)",
    );
    const set = [
      "area",
      "set",
      "dalbo",
      "--project",
      "dalbo",
      "--path",
      "docs/dalbo",
      "--principal",
      "clanker-1",
    ];
    expect(await run([...set, ...ONE])).toBe(0);
    expect(fake.printed.at(-1)).toMatch(/^dalbo: dalbo set /u);
    await run(["area", "set", "web", "--path", "apps/", ...ONE]);
    expect(await run(["areas"])).toBe(0);
    expect(fake.printed.at(-1)).toMatch(/dalbo\s+project:dalbo docs\/dalbo\/\s+clanker-1\s+-/u);
    expect(fake.printed.at(-1)).toMatch(/web\s+apps\/\s+-\s+-/u);
    expect(await run(["areas", "--json"])).toBe(0);
    expect(JSON.parse(fake.printed.at(-1) ?? "")).toHaveLength(2);
  });
});
