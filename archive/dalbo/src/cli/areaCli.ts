import { argument, command, multiple, object, option, string } from "@optique/core";
import { listAreas, setArea } from "../commands/areas.ts";
import {
  flagged,
  type Handler,
  PASSED,
  settle,
  storeOf,
  storeWords,
  taking,
  valued,
} from "./args.ts";
import { COORD_USAGE, wrote } from "./coord.ts";
import { renderAreas } from "./renderAreas.ts";

/** Areas of code (design/015): `dalbo area set`, `dalbo areas`. */

const areaWords = command(
  "set",
  object({
    area: argument(string({ metavar: "AREA" })),
    projects: multiple(option("--project", string({ metavar: "PROJECT" }))),
    paths: multiple(option("--path", string({ metavar: "FOLDER" }))),
    principal: valued("--principal", "CLANKER"),
    note: valued("--note", "TEXT"),
    ...storeWords,
  }),
);

const areasWords = object({ json: flagged("--json"), ...storeWords });

/** The area commands, for main's table. */
export const AREA_HANDLERS: Readonly<Record<string, Handler>> = {
  area: taking(areaWords, COORD_USAGE, async (ctx, asked, cwd) => {
    const { area, projects, paths, principal, note } = asked;
    const given = { area, projects, paths, principal, note };
    return wrote(ctx, `${area} set`, await setArea(ctx, cwd, storeOf(asked), given));
  }),
  areas: taking(areasWords, COORD_USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await listAreas(ctx, cwd, storeOf(asked)), (areas) => {
      ctx.print(asked.json === true ? JSON.stringify(areas, null, 2) : renderAreas(areas));
      return PASSED;
    }),
  ),
};
