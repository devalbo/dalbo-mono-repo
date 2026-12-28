import { describe, expect, it } from "vitest";
import { notOnceQuick } from "../../../src/quick/notOnceQuick.ts";
import { TAG_GROUPS, taggedInSchema, testFileSchema } from "../../../src/tags/tags.contract.ts";

/** What QUICK-06 doesn't meet: a feature that doesn't parse gives no scenario, so its command has none (slice-031g). */

describe("a feature that doesn't parse", () => {
  it("leaves its command with no quick scenario, beside its own fault", () => {
    // Arrange
    const slices = TAG_GROUPS.command.parse("slices");
    const broken = taggedInSchema.parse({ is: "does-not-parse", line: 3 });
    const file = testFileSchema.parse("docs/dalbo/features/slices.feature");

    // Act, Assert
    expect(notOnceQuick(new Map([[file, broken]]), new Set([slices]))).toEqual([
      { command: slices, at: [] },
    ]);
  });
});
