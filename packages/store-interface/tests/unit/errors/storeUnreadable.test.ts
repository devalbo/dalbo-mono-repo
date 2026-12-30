import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { sqliteNumberSchema, StoreUnreadableError, type Unreadable } from "dalbo-store-interface";
import { describe, expect, it } from "vitest";

const WHICH: Unreadable = {
  store: "evolu",
  folder: filePathSchema.parse("/store/of/evolu"),
  failed: { is: "folder" },
  errcode: sqliteNumberSchema.parse(26),
};
const SAID = shownWords("it can't be listed");

describe("what of a store can't be read, thrown (slice-062b, Design 9)", () => {
  it("has which it was, in the store's own words, and what caused it", () => {
    // Arrange
    const cause = new Error("disk full");

    // Act
    const unreadable = new StoreUnreadableError(WHICH, SAID, cause);

    // Assert
    expect(unreadable).toMatchObject({ ...WHICH, name: "StoreUnreadableError", cause });
    expect(unreadable.message).toBe(SAID);
  });

  it("has no cause where what was thrown is no error", () => {
    // Act
    const unreadable = new StoreUnreadableError(WHICH, SAID);

    // Assert
    expect(unreadable).not.toHaveProperty("cause");
  });
});
