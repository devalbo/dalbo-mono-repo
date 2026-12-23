import { describe, expect, it } from "vitest";
import {
  agentSchema,
  atSchema,
  blobSchema,
  branchNameSchema,
  commitSchema,
  planSourceSchema,
  canMove,
  holdsState,
  isSmelly,
  noteSchema,
  planPathSchema,
  repoSchema,
  SLICE_MOVES,
  SLICE_STATES,
  sliceIdSchema,
  sliceNameSchema,
} from "../../../src/facts/sliceSchema.ts";
import { V1_FACTS } from "../../../src/facts/v1/schemas.ts";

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
    expect(V1_FACTS.slice.parse(slice)).toEqual(slice);
    expect(V1_FACTS.sliceUpdate.parse(update)).toEqual(update);
  });

  it("refuses a field it doesn't know, and a state that isn't one", () => {
    expect(V1_FACTS.slice.safeParse({ ...slice, extra: "x" }).success).toBe(false);
    expect(V1_FACTS.sliceUpdate.safeParse({ ...update, state: "done" }).success).toBe(false);
  });
});

describe("git's names", () => {
  it("takes a commit or a blob in full, SHA-1 or SHA-256, and nothing shorter or upper case", () => {
    const sha1 = "0123456789abcdef0123456789abcdef01234567";
    const sha256 = `${sha1}0123456789abcdef01234567`;
    for (const schema of [commitSchema, blobSchema]) {
      expect([sha1, sha256].map((hash) => schema.safeParse(hash).success)).toEqual([true, true]);
      expect(
        [sha1.slice(0, 7), sha1.toUpperCase(), `${sha1}0`].map(
          (hash) => schema.safeParse(hash).success,
        ),
      ).toEqual([false, false, false]);
    }
  });

  it("takes a branch name as git would, cut to letters, digits and ._/-", () => {
    const accepted = ["main", "slice-003-some-short-name", "feature/x.y", "v1.2_rc"];
    const refused = [
      "",
      "-main",
      "/main",
      "main/",
      "main.",
      "a..b",
      "a//b",
      "main.lock",
      "has space",
      "a:b",
      "a~1",
    ];
    expect(accepted.filter((name) => !branchNameSchema.safeParse(name).success)).toEqual([]);
    expect(refused.filter((name) => branchNameSchema.safeParse(name).success)).toEqual([]);
  });
});

describe("a slice's start", () => {
  it("reads a slice's start, and refuses one whose branch or hash isn't one", () => {
    const started = {
      repo: "dalbo-mono-repo",
      slice: "slice-003",
      branch: "slice-003-some-short-name",
      onto: "main",
      plan: "docs/dalbo/plans/slice-003-some-short-name.md",
      planBlob: "89abcdef0123456789abcdef0123456789abcdef",
      from: "/tmp/plans/some.md",
      at: "2026-12-06T12:00:00.000Z",
    };
    expect(V1_FACTS.sliceStarted.parse(started)).toEqual(started);
    expect(planSourceSchema.safeParse("").success).toBe(false);
    for (const bad of [
      { branch: "-x" },
      { onto: "a..b" },
      { planBlob: "89abcde" },
      { from: "" },
      { extra: "x" },
    ]) {
      expect(V1_FACTS.sliceStarted.safeParse({ ...started, ...bad }).success).toBe(false);
    }
  });
});

describe("the slice's state machine", () => {
  it("lets a slice with no state yet take any state", () => {
    expect(SLICE_STATES.filter((to) => !canMove(null, to))).toEqual([]);
  });

  it("moves only as the table says, and never out of a landed state", () => {
    expect(canMove("planned", "building")).toBe(true);
    expect(canMove("building", "landed-on-main")).toBe(true);
    expect(canMove("building", "planned")).toBe(true);
    expect(canMove("dropped", "planned")).toBe(true);
    expect(canMove("dropped", "building")).toBe(false);
    expect(canMove("building", "building")).toBe(false);
    const final = ["landed-on-parent", "landed-on-main"] as const;
    expect(SLICE_STATES.filter((to) => final.some((from) => canMove(from, to)))).toEqual([]);
  });

  it("smells a landing that skipped the building, and no other move", () => {
    const smelly = SLICE_STATES.flatMap((from) =>
      SLICE_STATES.filter((to) => isSmelly(from, to)).map((to) => `${from} ${to}`),
    );
    expect(smelly.toSorted()).toEqual([
      "backlog landed-on-main",
      "backlog landed-on-parent",
      "planned landed-on-main",
      "planned landed-on-parent",
    ]);
  });

  it("holds landed-on-parent only for a subslice", () => {
    expect(SLICE_STATES.filter((state) => !holdsState(state, false))).toEqual(["landed-on-parent"]);
    expect(SLICE_STATES.filter((state) => !holdsState(state, true))).toEqual([]);
  });

  it("can drop a slice from every state that isn't final, or dropped", () => {
    const open = SLICE_STATES.filter(
      (state) => SLICE_MOVES[state].length > 0 && state !== "dropped",
    );
    expect(open.filter((state) => !canMove(state, "dropped"))).toEqual([]);
  });
});
