import { describe, expect, it } from "vitest";
import {
  roadmapOrder,
  listSlices,
  placeSlice,
  updateSlice,
  viewSlices,
} from "../../../src/commands/slices.ts";
import { defineSlice, linkSlice } from "../../../src/commands/sliceWrites.ts";
import type { Stored } from "../../../src/facts/schema.ts";
import { as, coordContext, dataOf, drawAreas, HERE } from "../../helpers/coord.ts";

const ME = as("clanker-1");

/** A board: two slices, one waiting on the other, both placed, one under way. */
const board = async () => {
  const { ctx } = await drawAreas(coordContext(), "dalbo", "web");
  const add = (slice: string, name: string, more = {}) =>
    defineSlice(ctx, HERE, ME, { slice, name, ...more });
  await add("slice-010", "first");
  await add("slice-010", "first, renamed", { plan: "docs/plans/slice-010.md" });
  await add("slice-011", "second");
  await add("slice-010a", "first's part");
  await linkSlice(ctx, HERE, ME, {
    slice: "slice-011",
    kind: "waits-on",
    target: "slice-010",
    remove: false,
  });
  await linkSlice(ctx, HERE, ME, {
    slice: "slice-011",
    kind: "affects",
    target: "dalbo",
    remove: false,
  });
  await linkSlice(ctx, HERE, ME, {
    slice: "slice-011",
    kind: "affects",
    target: "web",
    remove: false,
  });
  await linkSlice(ctx, HERE, ME, {
    slice: "slice-011",
    kind: "affects",
    target: "web",
    remove: true,
  });
  await placeSlice(ctx, HERE, ME, { slice: "slice-011" });
  await placeSlice(ctx, HERE, ME, { slice: "slice-010", before: "slice-011" });
  await updateSlice(ctx, HERE, ME, { slice: "slice-010", state: "building", owner: "clanker-c7" });
  await updateSlice(ctx, HERE, ME, { slice: "slice-010", note: "half done" });
  await updateSlice(ctx, HERE, ME, { slice: "slice-012", state: "planned" });
  return ctx;
};

describe("slices", () => {
  it("shows each slice as its facts make it now, the roadmap first in order", async () => {
    const ctx = await board();
    const views = dataOf(await listSlices(ctx, HERE, ME, {}));
    expect(views.map((view) => [view.place, view.slice])).toEqual([
      [1, "slice-010"],
      [2, "slice-011"],
      [null, "slice-010a"],
      [null, "slice-012"],
    ]);
    expect(views[0]).toMatchObject({
      name: "first, renamed",
      plan: "docs/plans/slice-010.md",
      state: "building",
      owner: "clanker-c7",
      note: "half done",
      children: ["slice-010a"],
      blocks: ["slice-011"],
      blockedBy: ["slice-010a"],
      ready: false,
    });
    expect(views[1]).toMatchObject({
      parent: null,
      waitsOn: ["slice-010"],
      blockedBy: ["slice-010"],
      ready: false,
      affects: ["dalbo"],
      state: null,
    });
    expect(views[2]).toMatchObject({ parent: "slice-010", children: [] });
    expect(views[3]).toMatchObject({ name: null, state: "planned" });
  });
});

describe("slices: filters and refusals", () => {
  it("filters by state and by owner", async () => {
    const ctx = await board();
    const slices = async (filter: object) =>
      dataOf(await listSlices(ctx, HERE, ME, filter)).map((view) => view.slice);
    expect(await slices({ state: "building" })).toEqual(["slice-010"]);
    expect(await slices({ owner: "clanker-c7" })).toEqual(["slice-010"]);
    expect(await slices({ owner: "nobody" })).toEqual([]);
    expect(await listSlices(ctx, "/nowhere", ME, {})).toMatchObject({ success: false });
  });

  it("refuses an update that sets nothing, and a bad slice id", async () => {
    const { ctx } = coordContext();
    expect(await updateSlice(ctx, HERE, ME, { slice: "slice-001" })).toMatchObject({
      error: { code: "NOTHING_TO_SET" },
    });
    expect(await defineSlice(ctx, HERE, ME, { slice: "s1", name: "x" })).toMatchObject({
      error: { code: "FACT_INVALID" },
    });
  });
});

const placed = (slice: string, before: string | null, at: string): Stored<"roadmapPlaced"> => ({
  repo: "r",
  slice,
  before,
  at,
  id: `${slice}@${at}`,
  author: null,
});

/** A slice set to planned. */
const update = (slice: string): Stored<"sliceUpdate"> => ({
  repo: "r",
  slice,
  state: "planned",
  owner: null,
  note: null,
  at: "1",
  id: slice,
  author: null,
});

describe("roadmapOrder", () => {
  it("replays each placing oldest first; a missing `before` places last", () => {
    expect(
      roadmapOrder([
        placed("slice-003", "slice-001", "3"),
        placed("slice-001", null, "1"),
        placed("slice-002", null, "2"),
        placed("slice-001", "slice-009", "4"),
      ]),
    ).toEqual(["slice-003", "slice-002", "slice-001"]);
  });

  it("orders slices off the roadmap by number", () => {
    const views = viewSlices({
      slice: [],
      sliceUpdate: [update("slice-010"), update("slice-009")],
      sliceLink: [],
      roadmapPlaced: [],
    });
    expect(views.map((view) => view.slice)).toEqual(["slice-009", "slice-010"]);
    const [onlyPlaced] = viewSlices({
      slice: [],
      sliceUpdate: [],
      sliceLink: [],
      roadmapPlaced: [placed("slice-004", null, "1")],
    });
    expect(onlyPlaced).toMatchObject({ slice: "slice-004", place: 1, name: null, at: "" });
  });
});
