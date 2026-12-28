import { describe, expect, it } from "vitest";
import { sliceIdSchema } from "dalbo-facts";
import { sliceItIsOn } from "#src/facts/landing/landing.ts";
import { begun, factsOf, unbegun } from "./keptRows.ts";

/** Which slice's branch a slice was landed on (slice-059, Design 4). */

const ASKED = sliceIdSchema.parse("slice-023e");

describe("the slice a slice is on", () => {
  it("is the one whose branch it began on, and not its parent", () => {
    // Arrange
    const facts = factsOf(
      begun("slice-023", "building", "main"),
      begun("slice-023a", "building", "slice-023-x"),
      begun("slice-023e", "building", "slice-023a-x"),
    );

    // Act
    const on = sliceItIsOn(facts, ASKED);

    // Assert
    expect(on).toBe("slice-023a");
  });

  it.each(["main", "candidate/main/2026-12-27-12-attempt-1"])(
    "is its parent by its id where it began on %s, which no slice has",
    (onto) => {
      // Arrange
      const facts = factsOf(
        begun("slice-023", "building", "main"),
        begun("slice-023e", "building", onto),
      );

      // Act
      const on = sliceItIsOn(facts, ASKED);

      // Assert
      expect(on).toBe("slice-023");
    },
  );
});

describe("the slice a slice is on, with no start to go by", () => {
  it("is its parent where no start is kept, whether or not anything's kept of either", () => {
    // Arrange
    const kept = [factsOf(unbegun("slice-023e", "landed-on-parent")), factsOf()];

    // Act
    const on = kept.map((facts) => sliceItIsOn(facts, ASKED));

    // Assert
    expect(on).toStrictEqual(["slice-023", "slice-023"]);
  });

  it("is none for a slice at the top", () => {
    // Arrange
    const facts = factsOf(begun("slice-023", "building", "main"));

    // Act
    const on = sliceItIsOn(facts, sliceIdSchema.parse("slice-023"));

    // Assert
    expect(on).toBeNull();
  });
});
