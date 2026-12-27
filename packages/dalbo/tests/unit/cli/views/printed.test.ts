import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { NOT_BUILT_YET } from "../../../../src/pages/views/roadmapHoles.ts";
import { roadmapPrinted } from "../../../../src/pages/views/roadmapPrinted.ts";
import { roadmapAnswer } from "../../../../src/pages/views/roadmapRows.ts";
import { moreOpenSchema, terminalWidthSchema } from "../../../../src/pages/views/view.contract.ts";
import { askedOf, factsOf } from "./asked.ts";

/** ROAD-05, and ROAD-08's grid (slice-039, Design 5 and "Flavors"): one answer, printed each way. */

const LONG = "a name that goes on well past the end of any terminal there is ".repeat(3).trim();
const FACTS = factsOf(
  {
    slice: "slice-001",
    state: "building",
    owner: "cl-rv1",
    name: "one | two\nthree\r\nfour | five",
  },
  { slice: "slice-001a", parent: "slice-001", owner: "cl-rv1", name: LONG },
  { slice: "slice-002" },
);
const [HOLE] = NOT_BUILT_YET;
const ONE_HOLE = HOLE === undefined ? [] : [HOLE];
const answered = (given: Parameters<typeof askedOf>[0]) =>
  roadmapAnswer(FACTS, askedOf(given), ONE_HOLE);
const across = (columns: z.input<typeof terminalWidthSchema>) => terminalWidthSchema.parse(columns);

describe("the roadmap as a table", () => {
  it("has each column as wide as its widest, a line break a space, and a long name whole", () => {
    // Act, Assert
    expect(roadmapPrinted(answered({}), "full", "table", null).split("\n")).toStrictEqual([
      "SLICE         STATE     OWNER   PARTS   WAITS FOR  NAME",
      "slice-001     building  cl-rv1  1 open  not built  one | two three four | five",
      `  slice-001a  -         cl-rv1  -       not built  ${LONG}`,
      "slice-002     -         -       -       not built  a name",
      "",
      "not built yet, in dalbo:",
      "  WAITS FOR  slice-020",
    ]);
  });

  it("has a dash for a slice never added, and says when its parts have all ended", () => {
    // Arrange
    const facts = factsOf(
      { slice: "slice-001", owner: "cl-rv1", added: null },
      { slice: "slice-001a", parent: "slice-001", state: "dropped" },
    );

    // Act, Assert
    expect(roadmapPrinted(roadmapAnswer(facts, askedOf(), []), "full", "table", null)).toBe(
      "SLICE      STATE  OWNER   PARTS      NAME\nslice-001  -      cl-rv1  all ended  -",
    );
  });

  it("says nothing under it once every column is built and none's left out", () => {
    // Act, Assert
    expect(
      roadmapPrinted(roadmapAnswer(FACTS, askedOf(), []), "full", "table", null),
    ).not.toContain("not built");

    // Arrange
    const all = roadmapAnswer(factsOf({ slice: "slice-001", state: "building" }), askedOf(), []);

    // Act, Assert
    expect(roadmapPrinted(all, "short", "table", null)).toBe(
      "SLICE      STATE     NAME\nslice-001  building  a name",
    );
  });
});

describe("the roadmap as markdown", () => {
  it("has the same rows and columns, a bar escaped, a part set in by its arrow, a list under it", () => {
    // Act, Assert
    expect(roadmapPrinted(answered({}), "full", "markdown", null).split("\n")).toStrictEqual([
      "| SLICE | STATE | OWNER | PARTS | WAITS FOR | NAME |",
      "| --- | --- | --- | --- | --- | --- |",
      String.raw`| slice-001 | building | cl-rv1 | 1 open | not built | one \| two three four \| five |`,
      `| ↳ slice-001a | - | cl-rv1 | - | not built | ${LONG} |`,
      "| slice-002 | - | - | - | not built | a name |",
      "",
      "not built yet, in dalbo:",
      "",
      "- WAITS FOR: slice-020",
    ]);
  });

  it("has short's three columns, and what's under it a list too", () => {
    // Act
    const short = roadmapPrinted(answered({ flavor: "short" }), "short", "markdown", null);

    // Assert
    expect(short.split("\n").slice(-3)).toEqual([
      "",
      "- 1 more open: view roadmap full",
      "- not built yet: waits for",
    ]);
  });
});

describe("nothing to show", () => {
  it.each([
    [{ moreOpen: 0, filtered: false }, "nothing open"],
    [{ moreOpen: 0, filtered: true }, "nothing open for that"],
    [
      { moreOpen: 1, filtered: true },
      "nothing being built or owned; 1 more open: view roadmap full",
    ],
  ])("is one line, the same in both formats: %j", ({ moreOpen, filtered }, said) => {
    // Arrange
    const answer: Parameters<typeof roadmapPrinted>[0] = {
      is: "nothing-open",
      filtered,
      moreOpen: moreOpenSchema.parse(moreOpen),
    };

    // Act, Assert
    expect(roadmapPrinted(answer, "short", "table", across(80))).toBe(said);
    expect(roadmapPrinted(answer, "short", "markdown", null)).toBe(said);
  });
});

describe("--show-grid", () => {
  const short = answered({ flavor: "short" });

  it("draws lines, and cuts short's names to the terminal", () => {
    // Act, Assert
    expect(roadmapPrinted(short, "short", "table", across(60)).split("\n").slice(0, 7)).toEqual([
      "┌──────────────┬──────────┬────────────────────────────────┐",
      "│ SLICE        │ STATE    │ NAME                           │",
      "├──────────────┼──────────┼────────────────────────────────┤",
      "│ slice-001    │ building │ one | two three four | five    │",
      "├──────────────┼──────────┼────────────────────────────────┤",
      "│   slice-001a │ -        │ a name that goes on well past… │",
      "└──────────────┴──────────┴────────────────────────────────┘",
    ]);
  });

  it("leaves a name twenty columns, however narrow the terminal, and draws no wider than it must", () => {
    // Act
    const lines = roadmapPrinted(short, "short", "table", across(1)).split("\n");

    // Assert
    expect(lines[5]).toBe("│   slice-001a │ -        │ a name that goes on… │");

    // Act
    const wide = roadmapPrinted(short, "short", "table", across(900)).split("\n");

    // Assert
    expect(wide[5]).toContain(`${LONG} │`);
  });
});

describe("--show-grid, what it cuts and what it doesn't", () => {
  it("drops an emoji the cut falls inside, its lines as wide as they were (cl-rp1/473#1)", () => {
    // Arrange
    const facts = factsOf({
      slice: "slice-001",
      state: "building",
      name: `${"n".repeat(18)}🐙${"n".repeat(9)}`,
    });
    const one = roadmapAnswer(facts, askedOf({ flavor: "short" }), ONE_HOLE);

    // Act
    const lines = roadmapPrinted(one, "short", "table", across(1)).split("\n");

    // Assert
    expect(lines[3]).toContain(`│ ${"n".repeat(18)}…  │`);
    expect(new Set(lines.slice(0, 5).map((line) => line.length)).size).toBe(1);
  });

  it("cuts nothing of full's", () => {
    // Act, Assert
    expect(roadmapPrinted(answered({}), "full", "table", across(40))).toContain(LONG);
  });
});
