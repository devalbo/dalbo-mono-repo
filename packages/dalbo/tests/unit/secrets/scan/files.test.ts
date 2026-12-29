import { describe, expect, it } from "vitest";
import { readOf } from "#src/secrets/scan/files.ts";
import { pathOf } from "./fakeScan.ts";

/** Which files the secrets scan reads, of those the repo has (slice-024, Design 2). */

describe("the files the secrets scan reads", () => {
  it("are all but the two archives', and any named like them", () => {
    // Arrange
    const kept = [
      "archive.md",
      "docs/archive/a.md",
      "docs/dalbo/system-of-record.md",
      "docs/guide/stores.md",
      "docs/changelog/a.md",
    ];
    const left = ["archive/dalbo/a.ts", "docs/dalbo/system-of-record/roadmap.md"];

    // Act
    const read = readOf([...left, ...kept].map((path) => pathOf(path)));

    // Assert
    expect(read).toStrictEqual(kept);
  });
});
