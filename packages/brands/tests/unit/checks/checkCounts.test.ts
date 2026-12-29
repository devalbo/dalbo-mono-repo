import { describe, expect, it } from "vitest";
import { countsInOrder, countsOf } from "#src/index.ts";

/** What a checker found, added up as its result has it (slice-023h). */

const at = (of: "let" | "any", file: "a.ts" | "b.ts" | "B.ts") => ({ of, in: file });

describe("countsOf", () => {
  it("adds up each thing in each place, by the thing and then the place", () => {
    // Arrange
    const found = [
      at("any", "b.ts"),
      at("let", "b.ts"),
      at("any", "a.ts"),
      at("let", "a.ts"),
      at("let", "b.ts"),
    ];

    // Act
    const counts = countsOf(found, true);

    // Assert
    expect(counts).toStrictEqual([
      { of: "any", in: "a.ts", many: 1, needsApproval: true },
      { of: "any", in: "b.ts", many: 1, needsApproval: true },
      { of: "let", in: "a.ts", many: 1, needsApproval: true },
      { of: "let", in: "b.ts", many: 2, needsApproval: true },
    ]);
  });

  it("has the same order whatever the computer's language: by the characters, capitals first", () => {
    // Act
    const counts = countsOf([at("any", "a.ts"), at("any", "B.ts"), at("any", "b.ts")], false);

    // Assert
    expect(counts.map((each) => each.in)).toStrictEqual(["B.ts", "a.ts", "b.ts"]);
  });

  it("is none of what isn't there", () => {
    // Act, Assert
    expect(countsOf([], true)).toStrictEqual([]);
  });
});

describe("countsInOrder", () => {
  it("refuses a count of none, which has no line", () => {
    // Act, Assert
    expect(() => countsInOrder([{ ...at("let", "a.ts"), many: 0, needsApproval: false }])).toThrow(
      "many",
    );
  });
});
