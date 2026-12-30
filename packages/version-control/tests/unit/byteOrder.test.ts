import { filePathSchema } from "dalbo-facts";
import { inByteOrder, inByteOrderBy } from "dalbo-version-control";
import { describe, expect, it } from "vitest";

/** The order of paths, by their bytes, as git has it (slice-012f, answer 13). */

describe("byte order", () => {
  it("is the names' UTF-8 bytes', a shorter first, each once, one past U+FFFF after one before it", () => {
    // Arrange
    const names = ["b", "ab", "é", "a", "a", "B", "\u{1F600}", "\uFF5E", "a/b", "a.b"];

    // Act
    const ordered = inByteOrder(names.map((name) => filePathSchema.parse(name)));

    // Assert
    expect(ordered).toStrictEqual(["B", "a", "a.b", "a/b", "ab", "b", "é", "\uFF5E", "\u{1F600}"]);
  });

  it("orders whatever has a path by it", () => {
    // Arrange
    const [first, second] = [{ at: filePathSchema.parse("a") }, { at: filePathSchema.parse("b") }];

    // Act
    const ordered = inByteOrderBy([second, first], ({ at }) => at);

    // Assert
    expect(ordered).toStrictEqual([first, second]);
  });
});
