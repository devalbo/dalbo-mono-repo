import { nextOf, roadmapOf } from "../commands/roadmap.ts";
import { viewSlices } from "../commands/slices.ts";
import type { ReportFacts } from "./facts.ts";
import type { ReportData } from "./schema.ts";

/** The roadmap: the ordered slices still to do, what's next, and how many are ready or blocked. */
export const buildRoadmap = (
  facts: ReportFacts,
  agent: string | undefined,
): ReportData<"roadmap"> => {
  const all = roadmapOf(viewSlices(facts));
  const shown = all.filter((entry) => agent === undefined || entry.view.owner === agent);
  const ready = shown.filter((entry) => entry.view.ready).length;
  return {
    next: nextOf(all, agent)?.view.slice ?? null,
    counts: { open: shown.length, ready, blocked: shown.length - ready },
    slices: shown.map(({ view, position, placed }) => ({
      position,
      placed,
      slice: view.slice,
      name: view.name,
      state: view.state,
      owner: view.owner,
      ready: view.ready,
      blockedBy: [...view.blockedBy],
      waitsOn: [...view.waitsOn],
      children: [...view.children],
      affects: [...view.affects],
    })),
  };
};
