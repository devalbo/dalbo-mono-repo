import { describe, expect, it } from "vitest";
import { roadmapAnswer, roadmapRowsOf } from "#src/pages/views/roadmapRows.ts";
import { askedOf, factsOf, shown } from "./asked.ts";

/** ROAD-02 (slice-039, Design 2): which slices, in what order, each part under its parent. */

const FULL = askedOf({});
const partsIn = (...of: Parameters<typeof roadmapRowsOf>) =>
  roadmapRowsOf(...of).map(({ slice, parts }) => [
    slice,
    parts.is === "open" ? parts.count : parts.is,
  ]);

describe("the roadmap's order", () => {
  it("is building, planned, no state, backlog; then the one added first", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-001", state: "backlog" },
      { slice: "slice-002" },
      { slice: "slice-003", state: "planned" },
      { slice: "slice-004", state: "building", added: 9 },
      { slice: "slice-005", state: "building", added: 8 },
    );

    // Act, Assert
    expect(shown(roadmapRowsOf(facts, FULL))).toStrictEqual([
      "slice-005",
      "slice-004",
      "slice-003",
      "slice-002",
      "slice-001",
    ]);
  });

  it("has two added at one time by their ids, and those never added last", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-012", owner: "cl-rv1", added: null },
      { slice: "slice-011", owner: "cl-rv1", added: null },
      { slice: "slice-010", added: 3 },
      { slice: "slice-009", added: 3 },
    );

    // Act, Assert
    expect(shown(roadmapRowsOf(facts, FULL))).toStrictEqual([
      "slice-009",
      "slice-010",
      "slice-011",
      "slice-012",
    ]);
    expect(roadmapRowsOf(facts, FULL).at(-1)?.name).toBeNull();
  });
});

describe("the roadmap's order, by parts", () => {
  it("puts a slice where an open part of it is, at any depth, and not where an ended one or a purpose's is", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-001", state: "planned" },
      { slice: "slice-002" },
      { slice: "slice-002a", parent: "slice-002" },
      { slice: "slice-002a1", parent: "slice-002a", state: "building" },
      { slice: "slice-003", state: "backlog" },
      { slice: "slice-003.verification", parent: "slice-003", state: "building" },
      { slice: "slice-003a", parent: "slice-003", state: "dropped" },
    );

    // Act, Assert
    expect(shown(roadmapRowsOf(facts, FULL))).toStrictEqual([
      "slice-002",
      "  slice-002a",
      "    slice-002a1",
      "slice-001",
      "slice-003",
    ]);
  });
});

describe("a slice's parts", () => {
  const facts = factsOf(
    { slice: "slice-001" },
    { slice: "slice-001a", parent: "slice-001", state: "building" },
    { slice: "slice-001b", parent: "slice-001", state: "planned" },
    { slice: "slice-001a1", parent: "slice-001a" },
    { slice: "slice-002" },
    { slice: "slice-002a", parent: "slice-002", state: "landed-on-parent" },
    { slice: "slice-003" },
    { slice: "slice-003.implementation", parent: "slice-003", state: "building" },
  );

  it("are its own alone, a purpose's never counted, and said when they've all ended", () => {
    // Act, Assert
    expect(partsIn(facts, FULL)).toStrictEqual([
      ["slice-001", 2],
      ["slice-001a", 1],
      ["slice-001a1", "none"],
      ["slice-001b", "none"],
      ["slice-002", "all-ended"],
      ["slice-003", "none"],
    ]);
  });

  it("are there with --all, a purpose's too, and still not counted", () => {
    // Act
    const all = roadmapRowsOf(facts, askedOf({ all: true }));

    // Assert
    expect(shown(all)).toContain("  slice-003.implementation");
    expect(shown(all)).toContain("  slice-002a");

    // Act, Assert
    expect(partsIn(facts, askedOf({ all: true }))).toContainEqual(["slice-003", "none"]);
  });
});

describe("a part whose parent isn't shown", () => {
  it("is at the left: one that has ended, one a filter took out, one there's no row of", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-001", state: "landed-on-main" },
      { slice: "slice-001a", parent: "slice-001", owner: "cl-rv1" },
      { slice: "slice-002", owner: "cl-vk7" },
      { slice: "slice-002a", parent: "slice-002", owner: "cl-rv1" },
      { slice: "slice-002a1", parent: "slice-002a", owner: "cl-rv1" },
      { slice: "slice-009a", parent: "slice-009", owner: "cl-rv1" },
    );

    // Act, Assert
    expect(shown(roadmapRowsOf(facts, FULL))).toStrictEqual([
      "slice-001a",
      "slice-002",
      "  slice-002a",
      "    slice-002a1",
      "slice-009a",
    ]);
    expect(shown(roadmapRowsOf(facts, askedOf({ owner: "cl-rv1" })))).toStrictEqual([
      "slice-001a",
      "slice-002a",
      "  slice-002a1",
      "slice-009a",
    ]);
  });
});

const ENDED = factsOf(
  { slice: "slice-001", state: "dropped", added: 5 },
  { slice: "slice-002", state: "landed-on-main", added: 4 },
  { slice: "slice-003", state: "backlog" },
  { slice: "slice-004", state: "landed-on-main" },
  { slice: "slice-004a", parent: "slice-004", state: "building" },
  { slice: "slice-004.verification", parent: "slice-004", state: "landed-on-parent" },
);

describe("those that have ended", () => {
  it("come after the open with --all, in one group; one with an open part is where that part is", () => {
    // Act, Assert
    expect(shown(roadmapRowsOf(ENDED, askedOf({ all: true })))).toStrictEqual([
      "slice-004",
      "  slice-004a",
      "  slice-004.verification",
      "slice-003",
      "slice-002",
      "slice-001",
    ]);
  });

  it("aren't asked of where another state is: a part of one is read by its own time", () => {
    // Arrange
    const planned = factsOf(
      { slice: "slice-001", state: "dropped", added: 1 },
      { slice: "slice-001a", parent: "slice-001", state: "planned", added: 9 },
      { slice: "slice-002", state: "planned", added: 5 },
    );

    // Act, Assert
    expect(shown(roadmapRowsOf(planned, askedOf({ state: "planned" })))).toStrictEqual([
      "slice-002",
      "slice-001a",
    ]);
  });

  it("need no --all where their state is asked for, but a purpose's part does", () => {
    // Act, Assert
    expect(shown(roadmapRowsOf(ENDED, askedOf({ state: "landed-on-main" })))).toStrictEqual([
      "slice-004",
      "slice-002",
    ]);

    // Arrange
    const parts = { state: "landed-on-parent" };

    // Act, Assert
    expect(roadmapRowsOf(ENDED, askedOf(parts))).toStrictEqual([]);
    expect(shown(roadmapRowsOf(ENDED, askedOf({ ...parts, all: true })))).toStrictEqual([
      "slice-004.verification",
    ]);
  });
});

describe("short", () => {
  const facts = factsOf(
    { slice: "slice-001" },
    { slice: "slice-001a", parent: "slice-001", state: "building" },
    { slice: "slice-002", state: "backlog", owner: "cl-rv1" },
    { slice: "slice-003", state: "planned", owner: "cl-rv1" },
    { slice: "slice-004", state: "landed-on-main", owner: "cl-rv1" },
    { slice: "slice-005.verification", parent: "slice-005", state: "building", owner: "cl-rv1" },
  );
  const answer = (given: Parameters<typeof askedOf>[0]) =>
    roadmapAnswer(facts, askedOf({ flavor: "short", ...given }), []);

  it("is what's being built, and what has an owner outside the backlog, and counts the open it leaves out", () => {
    // Act
    const { rows, moreOpen } = { rows: [], ...answer({}) };

    // Assert
    expect(shown(rows)).toStrictEqual(["slice-001a", "slice-003"]);
    expect(moreOpen).toBe(2);
  });

  it("counts none that has ended, and says whether a filter was given", () => {
    // Act, Assert
    expect(answer({ state: "backlog" })).toStrictEqual({
      is: "nothing-open",
      filtered: true,
      moreOpen: 1,
    });
    expect(answer({ state: "dropped" })).toStrictEqual({
      is: "nothing-open",
      filtered: true,
      moreOpen: 0,
    });
    expect(answer({ state: "landed-on-main" })).toMatchObject({ is: "table", moreOpen: 0 });
    expect(answer({ owner: "cl-rv1" })).toMatchObject({ is: "table", moreOpen: 1 });
    expect(roadmapAnswer(factsOf(), askedOf({}), [])).toStrictEqual({
      is: "nothing-open",
      filtered: false,
      moreOpen: 0,
    });
  });

  it("is of full that none is left out", () => {
    // Act, Assert
    expect(roadmapAnswer(facts, askedOf({}), [])).toMatchObject({ is: "table", moreOpen: 0 });
  });
});
