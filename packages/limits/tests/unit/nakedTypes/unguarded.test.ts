import { describe, expect, it } from "vitest";
import { listTextSchema } from "#src/nakedTypes/naked.contract.ts";
import { nakedListIn } from "#src/nakedTypes/list.ts";

/** What a planted fault got past slice-040a's tests by (cl-rv1's review). In `limits/tests/unit/nakedTypes/`. */

describe("the approved list", () => {
  it("a list with its own files twice, each whole, is refused by that name", () => {
    // Arrange
    const text = listTextSchema.parse(
      '{ "approval": "devalbo", "files": { "a.ts": 1 }, "forGood": {}, "files": {} }',
    );

    // Act
    const read = () => nakedListIn(text);

    // Assert
    expect(read).toThrow("listed twice, where each is once: files");
  });
});
