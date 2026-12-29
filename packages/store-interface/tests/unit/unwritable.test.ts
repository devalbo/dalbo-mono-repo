import {
  isForEveryCommand,
  StoreUnwritableError,
  unwritablePathSchema,
} from "dalbo-store-interface";
import { storeFolderSchema, TEN_SECONDS } from "dalbo-facts";
import { lockedBySomebody } from "dalbo-facts/shared-test";
import { describe, expect, it } from "vitest";

describe("a refusal every command meets the same way", () => {
  it("is a lock's or a file that can't be written, and nothing else thrown", () => {
    // Arrange
    const folder = storeFolderSchema.parse("/stores/a");

    // Act, Assert
    expect(isForEveryCommand(lockedBySomebody(folder, TEN_SECONDS.ms(), "sqlite"))).toBe(true);
    expect(
      isForEveryCommand(new StoreUnwritableError(unwritablePathSchema.parse("/a"), "EACCES")),
    ).toBe(true);
    expect(isForEveryCommand(new Error("anything else"))).toBe(false);
  });
});
