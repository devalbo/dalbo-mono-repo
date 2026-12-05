import { argument, command, constant, object, optional, or, string } from "@optique/core";
import { listRoadmap, nextSlice } from "../commands/roadmap.ts";
import { listSlices, placeSlice, updateSlice } from "../commands/slices.ts";
import { assignSlice, defineSlice, linkSlice } from "../commands/sliceWrites.ts";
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
import { COORD_USAGE, note, wrote } from "./coord.ts";
import { renderNext, renderRoadmap, renderSigned, renderSlices } from "./renderCoord.ts";

/** Slices: `dalbo slice add|assign|set|link|place`, `dalbo slices`, `dalbo roadmap`, `dalbo next`. */

const sliceArg = argument(string({ metavar: "SLICE" }));

const sliceWords = or(
  command(
    "add",
    object({
      asked: constant("add"),
      slice: optional(sliceArg),
      name: valued("--name", "NAME"),
      parent: valued("--parent", "SLICE"),
      plan: valued("--plan", "PATH"),
      ...storeWords,
    }),
  ),
  command(
    "assign",
    object({
      asked: constant("assign"),
      slice: sliceArg,
      agent: argument(string({ metavar: "AGENT" })),
      note,
      ...storeWords,
    }),
  ),
  command(
    "set",
    object({
      asked: constant("set"),
      slice: sliceArg,
      state: valued("--state", "STATE"),
      owner: valued("--owner", "AGENT"),
      note,
      ...storeWords,
    }),
  ),
  command(
    "link",
    object({
      asked: constant("link"),
      slice: sliceArg,
      waitsOn: valued("--waits-on", "SLICE"),
      affects: valued("--affects", "AREA"),
      remove: flagged("--remove"),
      ...storeWords,
    }),
  ),
  command(
    "place",
    object({
      asked: constant("place"),
      slice: sliceArg,
      before: valued("--before", "SLICE"),
      ...storeWords,
    }),
  ),
);

const runSlice = taking(sliceWords, COORD_USAGE, async (ctx, asked, cwd) => {
  const store = storeOf(asked);
  if (asked.asked === "add") {
    const { slice, name, parent, plan } = asked;
    const given = { slice, name, parent, plan };
    return settle(ctx, await defineSlice(ctx, cwd, store, given), (added) => {
      ctx.print(renderSigned(`${added.slice} added`, added));
      return PASSED;
    });
  }
  const { slice } = asked;
  if (asked.asked === "assign") {
    const given = { slice, agent: asked.agent, note: asked.note };
    return wrote(ctx, `${slice} assigned`, await assignSlice(ctx, cwd, store, given));
  }
  if (asked.asked === "set") {
    const given = { slice, state: asked.state, owner: asked.owner, note: asked.note };
    return wrote(ctx, `${slice} set`, await updateSlice(ctx, cwd, store, given));
  }
  if (asked.asked === "link") {
    const { waitsOn } = asked;
    const given = {
      slice,
      kind: waitsOn === undefined ? ("affects" as const) : ("waits-on" as const),
      target: waitsOn ?? asked.affects,
      remove: asked.remove === true,
    };
    return wrote(ctx, `${slice} linked`, await linkSlice(ctx, cwd, store, given));
  }
  const given = { slice, before: asked.before };
  return wrote(ctx, `${slice} placed`, await placeSlice(ctx, cwd, store, given));
});

const slicesWords = object({
  state: valued("--state", "STATE"),
  owner: valued("--owner", "AGENT"),
  ...storeWords,
});

const roadmapWords = object({ agent: valued("--agent", "AGENT"), ...storeWords });

/** The slice commands, for main's table. */
export const SLICE_HANDLERS: Readonly<Record<string, Handler>> = {
  slice: runSlice,
  slices: taking(slicesWords, COORD_USAGE, async (ctx, asked, cwd) => {
    const filter = { state: asked.state, owner: asked.owner };
    return settle(ctx, await listSlices(ctx, cwd, storeOf(asked), filter), (views) => {
      ctx.print(renderSlices(views));
      return PASSED;
    });
  }),
  roadmap: taking(roadmapWords, COORD_USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await listRoadmap(ctx, cwd, storeOf(asked), asked.agent), (entries) => {
      ctx.print(renderRoadmap(entries));
      return PASSED;
    }),
  ),
  next: taking(roadmapWords, COORD_USAGE, async (ctx, asked, cwd) =>
    settle(ctx, await nextSlice(ctx, cwd, storeOf(asked), asked.agent), (found) => {
      ctx.print(renderNext(found));
      return PASSED;
    }),
  ),
};
