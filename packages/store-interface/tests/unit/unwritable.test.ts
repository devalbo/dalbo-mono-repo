import {
  isForEveryCommand,
  StoreListDiffersError,
  StoreUnwritableError,
  unwritablePathSchema,
} from "dalbo-store-interface";
import { storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { lockedBySomebody } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";

describe("a refusal every command meets the same way", () => {
  it("is a lock's, a file that can't be written or a list that isn't this dalbo's, and nothing else thrown", () => {
    // Arrange
    const folder = storeFolderSchema.parse("/stores/a");

    // Act, Assert
    expect(isForEveryCommand(lockedBySomebody(folder, TEN_SECONDS.ms(), "sqlite"))).toBe(true);
    expect(
      isForEveryCommand(
        new StoreUnwritableError("sqlite", unwritablePathSchema.parse("/a"), "EACCES"),
      ),
    ).toBe(true);
    expect(
      isForEveryCommand(new StoreListDiffersError("sqlite", { is: "missing", found: "none" })),
    ).toBe(true);
    expect(isForEveryCommand(new Error("anything else"))).toBe(false);
  });
});
