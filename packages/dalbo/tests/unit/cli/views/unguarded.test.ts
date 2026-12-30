import { describe, expect, it } from "vitest";
import { holesStanding, NOT_BUILT_YET } from "#src/pages/views/roadmapHoles.ts";
import { broughtSaid, roadmapPrinted } from "#src/pages/views/roadmapPrinted.ts";
import { roadmapAnswer, roadmapRowsOf } from "#src/pages/views/roadmapRows.ts";
import { askedOf, factsOf, shown } from "./asked.ts";

/** slice-039's cases from its review, by cl-vk7: each is of code that was right with no case to hold it. */

describe("the roadmap, where nothing held it", () => {
  it("has a part at the left where its parent isn't shown, though its parent's parent is", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-001", owner: "cl-rv1" },
      { slice: "slice-001a", parent: "slice-001", owner: "cl-vk7" },
      { slice: "slice-001a1", parent: "slice-001a", owner: "cl-rv1" },
    );

    // Act, Assert
    expect(shown(roadmapRowsOf(facts, askedOf({ owner: "cl-rv1" })))).toStrictEqual([
      "slice-001",
      "slice-001a1",
    ]);
  });

  it("goes by when a slice was first added, where it was added again with another name", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-001", added: 1, name: "as it was" },
      { slice: "slice-002", added: 5 },
      { slice: "slice-001", added: 9, name: "as it is" },
    );

    // Act
    const rows = roadmapRowsOf(facts, askedOf({}));

    // Assert
    expect(shown(rows)).toStrictEqual(["slice-001", "slice-002"]);
    expect(rows[0]?.name).toBe("as it is");
  });
});

describe("the roadmap's columns and names, where nothing held them", () => {
  it("knows each slice that brings a column by its own row", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-020", id: "J1KCk2yKfIKHmmzPuHF0Yw", state: "landed-on-main" },
      { slice: "slice-002c", id: "O3jUX3etm0IEGgGY2ziv_A", state: "landed-on-main" },
    );

    // Act
    const overdue = holesStanding(NOT_BUILT_YET, facts).filter(
      ({ stands }) => stands === "overdue",
    );

    // Assert
    expect(overdue.map((hole) => broughtSaid(hole))).toStrictEqual([
      "slice-020, landed: overdue",
      "slice-002c, landed: overdue",
    ]);
  });

  it.each(["\u2028", "\u2029"])("has a name in one line, whichever break it has: %j", (cut) => {
    // Act
    const answer = roadmapAnswer(
      factsOf({ slice: "slice-001", state: "building", name: `one${cut}two` }),
      askedOf({ flavor: "short" }),
      [],
    );

    // Assert
    expect(roadmapPrinted(answer, "short", "table", null)).toContain("one two");
  });
});
