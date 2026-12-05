import {
  type AreaView,
  areaOfPath,
  areaOfProject,
  type ProjectRoots,
  viewAreas,
} from "../commands/areas.ts";
import { viewSlices } from "../commands/slices.ts";
import { latestSmells } from "../commands/smells.ts";
import { quantile } from "../utils/stats.ts";
import { inWindow, type ReportFacts } from "./facts.ts";
import type { ReportData } from "./schema.ts";

type Activity = ReportData<"areas">["outside"];

/** Task runs and smells, counted by area (null: under no area). */
const activityOf = (
  facts: ReportFacts,
  areas: readonly AreaView[],
  roots: ProjectRoots,
  since: number | null,
): ((area: string | null) => Activity) => {
  const runs = new Map<string | null, { ms: number[]; failed: number }>();
  for (const run of facts.taskRun.filter((each) => inWindow(each.at, since))) {
    const area = areaOfProject(areas, roots, run.project);
    const entry = runs.get(area) ?? { ms: [], failed: 0 };
    runs.set(area, {
      ms: [...entry.ms, run.ms],
      failed: entry.failed + Number(run.status === "failed"),
    });
  }
  const smells = new Map<string | null, number>();
  const lint = latestSmells({ tasks: facts.taskRun, counts: facts.taskCount, smells: facts.smell });
  for (const project of lint) {
    const root = roots.get(project.project) ?? `${project.project}/`;
    for (const smell of project.smells) {
      const area = areaOfPath(areas, roots, `${root}${smell.file}`);
      smells.set(area, (smells.get(area) ?? 0) + 1);
    }
  }
  return (name) => {
    const run = runs.get(name);
    return {
      taskRuns: run?.ms.length ?? 0,
      failed: run?.failed ?? 0,
      medianMs: quantile(run?.ms ?? [], 0.5) ?? null,
      smells: smells.get(name) ?? 0,
    };
  };
};

/**
 * Each area of code: its principal and the clankers concerned, the open slices that affect it, and
 * its task runs and smells; and what falls under no area. Worked out from the areas as drawn now.
 */
export const buildAreas = (
  facts: ReportFacts,
  roots: ProjectRoots,
  since: number | null,
): ReportData<"areas"> => {
  const areas = viewAreas(facts);
  const activity = activityOf(facts, areas, roots, since);
  const open = viewSlices(facts).filter(
    (slice) => slice.state !== "completed" && slice.state !== "dropped",
  );
  return {
    areas: areas.map((area) => ({
      area: area.area,
      principal: area.principal,
      concerned: [...area.concerned],
      projects: [...area.projects],
      paths: [...area.paths],
      note: area.note,
      slices: open.filter((slice) => slice.affects.includes(area.area)).map((slice) => slice.slice),
      ...activity(area.area),
    })),
    outside: activity(null),
  };
};
