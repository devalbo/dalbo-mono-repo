import { describe, expect, it } from "vitest";
import { tableRowSchema } from "dalbo-facts";

/** A row as a database's table gives it: whatever a cell has is passed on, for whoever checks the row to refuse it by its name (slice-057n). */

const HEAD = { id: "8QmTq0aXb1cD2eF3gH4iJw", author: "cl-rv1" };

describe("a table's row", () => {
  it("has each cell's words, number or nothing, as they are", () => {
    // Arrange
    const row = { ...HEAD, says: "a", many: 2, none: null };

    // Act, Assert
    expect(tableRowSchema.parse(row)).toStrictEqual(row);
  });

  it.each([
    ["bytes, as a list of them", new Uint8Array([1, 2]), [1, 2]],
    ["a number with no end, in words", Infinity, "Infinity"],
  ])("isn't refused for a cell no kind has: %s", (_what, cell, read) => {
    // Act, Assert
    expect(tableRowSchema.parse({ ...HEAD, cell })).toStrictEqual({ ...HEAD, cell: read });
  });

  it("is refused where it says no id", () => {
    // Act, Assert
    expect(tableRowSchema.safeParse({ author: "cl-rv1" }).success).toBe(false);
  });
});
