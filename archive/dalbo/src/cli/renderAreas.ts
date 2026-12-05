import type { AreaView } from "../commands/areas.ts";
import { duration } from "../commands/merge/record.ts";
import type { ReportData } from "../reports/schema.ts";
import { table } from "./renderReport.ts";

/** An area's projects and folders, as one cell. */
const drawn = (area: { readonly projects: readonly string[]; readonly paths: readonly string[] }) =>
  [...area.projects.map((project) => `project:${project}`), ...area.paths].join(" ");

/** `dalbo areas`: each area, what it's made of, its principal and who's concerned. */
export const renderAreas = (areas: readonly AreaView[]): string =>
  areas.length === 0
    ? "dalbo: no areas yet (dalbo area set <name> --project … --path …)"
    : table([
        ["area", "made of", "principal", "concerned"],
        ...areas.map((area) => [
          area.area,
          drawn(area),
          area.principal ?? "-",
          area.concerned.join(" ") || "-",
        ]),
      ]);

/** The areas report: each area's principal, open slices, task runs and smells. */
export const areasText = (data: ReportData<"areas">): string =>
  table([
    ["area", "principal", "open slices", "task runs", "failed", "median", "smells"],
    ...[...data.areas, { area: "(no area)", principal: null, slices: [], ...data.outside }].map(
      (area) => [
        area.area,
        area.principal ?? "-",
        area.slices.join(" ") || "-",
        String(area.taskRuns),
        String(area.failed),
        area.medianMs === null ? "-" : duration(area.medianMs),
        String(area.smells),
      ],
    ),
  ]);
