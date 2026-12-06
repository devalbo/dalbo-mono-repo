import { describe, expect, it } from "vitest";
import {
  agentSchema,
  atSchema,
  canMove,
  holdsState,
  noteSchema,
  planPathSchema,
  repoSchema,
  SLICE_MOVES,
  SLICE_SCHEMAS,
  SLICE_STATES,
  sliceIdSchema,
  sliceNameSchema,
} from "../../../src/facts/sliceSchema.ts";

describe("slice id shapes", () => {
  it("accepts levels alternating a letter and a number, a letter first, and nothing else", () => {
    const accepted = [
      "slice-273",
      "slice-273c",
      "slice-273c2",
      "slice-273c2a",
      "slice-273c2a1",
      "slice-273c12",
      "slice-273c12b3",
      "slice-1000",
    ];
    const refused = [
      "slice-273C",
      "slice-2732x-",
      "slice-",
      "slice-273-",
      "slice-27",
      "slice-273c0",
      "slice-273c02",
      "slice-273c2ab",
      "slice-007ab",
      "slice-225cca1",
    ];
    expect(accepted.filter((id) => !sliceIdSchema.safeParse(id).success)).toEqual([]);
    expect(refused.filter((id) => sliceIdSchema.safeParse(id).success)).toEqual([]);
  });
});

describe("the slice facts' fields", () => {
  it("takes repos, agents and times in their shapes only", () => {
    expect(repoSchema.safeParse("dalbo-mono-repo").success).toBe(true);
    expect(repoSchema.safeParse("Dalbo Mono").success).toBe(false);
    expect(agentSchema.safeParse("clanker-d-albo-1").success).toBe(true);
    expect(agentSchema.safeParse("-clanker").success).toBe(false);
    expect(atSchema.safeParse("2026-12-05T23:10:39.894Z").success).toBe(true);
    expect(atSchema.safeParse("yesterday").success).toBe(false);
  });

  it("refuses an empty name, plan or note", () => {
    expect(
      [sliceNameSchema, planPathSchema, noteSchema].map((s) => s.safeParse("").success),
    ).toEqual([false, false, false]);
  });
});

describe("the slice facts", () => {
  const slice = {
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    name: "promote the minimum from the archive",
    parent: null,
    plan: "docs/dalbo/plans/slice-001-promote-minimum.md",
    at: "2026-12-05T23:10:39.894Z",
  };
  const update = {
    repo: "dalbo-mono-repo",
    slice: "slice-001",
    state: "building",
    owner: "clanker-d-albo-1",
    note: null,
    at: "2026-12-05T23:12:20.614Z",
  };

  it("reads a slice and a change to one, field for field, as the archive's dalbo wrote them", () => {
    expect(SLICE_SCHEMAS.slice.parse(slice)).toEqual(slice);
    expect(SLICE_SCHEMAS.sliceUpdate.parse(update)).toEqual(update);
  });

  it("refuses a field it doesn't know, and a state that isn't one", () => {
    expect(SLICE_SCHEMAS.slice.safeParse({ ...slice, extra: "x" }).success).toBe(false);
    expect(SLICE_SCHEMAS.sliceUpdate.safeParse({ ...update, state: "done" }).success).toBe(false);
  });
});

describe("the slice's state machine", () => {
  it("lets a slice with no state yet take any state", () => {
    expect(SLICE_STATES.filter((to) => !canMove(null, to))).toEqual([]);
  });

  it("moves only as the table says, and never out of a landed state or dropped", () => {
    expect(canMove("planned", "building")).toBe(true);
    expect(canMove("building", "landed-on-main")).toBe(true);
    expect(canMove("building", "planned")).toBe(false);
    expect(canMove("building", "building")).toBe(false);
    const final = ["landed-on-parent", "landed-on-main", "dropped"] as const;
    expect(SLICE_STATES.filter((to) => final.some((from) => canMove(from, to)))).toEqual([]);
  });

  it("holds landed-on-parent only for a subslice", () => {
    expect(SLICE_STATES.filter((state) => !holdsState(state, false))).toEqual(["landed-on-parent"]);
    expect(SLICE_STATES.filter((state) => !holdsState(state, true))).toEqual([]);
  });

  it("can drop a slice from every state that isn't final", () => {
    const open = SLICE_STATES.filter((state) => SLICE_MOVES[state].length > 0);
    expect(open.filter((state) => !canMove(state, "dropped"))).toEqual([]);
  });
});
