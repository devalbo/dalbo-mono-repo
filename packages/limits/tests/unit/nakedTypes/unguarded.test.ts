import { describe, expect, it } from "vitest";
import { nakedListIn } from "#src/nakedTypes/list.ts";
import { listText } from "./asked.ts";

/** What a planted fault got past slice-040a's tests by (cl-rv1's review). In `limits/tests/unit/nakedTypes/`. */

describe("the approved list", () => {
  it("a file for good twice is refused by its name", () => {
    // Arrange
    const text = listText(
      [["a.ts", 1]],
      [
        ["a.ts", "one"],
        ["a.ts", "two"],
      ],
    );

    // Act
    const read = () => nakedListIn(text);

    // Assert
    expect(read).toThrow("listed twice, where each is once: a.ts");
  });
});
