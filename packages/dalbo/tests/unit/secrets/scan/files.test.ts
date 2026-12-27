import { describe, expect, it } from "vitest";
import { pathsIn } from "../../../../src/secrets/scan/files.ts";
import { gitListOf } from "./fakeScan.ts";

/** Which files the secrets scan reads, from git's list (slice-024, Design 2). */

describe("pathsIn, git's list split (Design 2)", () => {
  it("splits on NUL, a name outside ASCII or with a newline as it is", () => {
    // Arrange
    const names = ["a.ts", "café.txt", "two\nlines.md"];

    // Act, Assert
    expect(pathsIn(gitListOf(names))).toEqual(names);
  });

  it("gives a path once, a file in conflict being listed for each side", () => {
    // Act, Assert
    expect(pathsIn(gitListOf(["a.ts", "a.ts", "b.ts"]))).toEqual(["a.ts", "b.ts"]);
  });

  it("leaves out the two archives, and nothing named like them", () => {
    // Arrange
    const kept = [
      "archive.md",
      "docs/archive/a.md",
      "docs/dalbo/system-of-record.md",
      "docs/guide/stores.md",
      "docs/changelog/a.md",
    ];
    const left = ["archive/dalbo/a.ts", "docs/dalbo/system-of-record/roadmap.md"];

    // Act, Assert
    expect(pathsIn(gitListOf([...left, ...kept]))).toEqual(kept);
  });

  it("gives none for an empty list", () => {
    // Act, Assert
    expect(pathsIn(gitListOf([]))).toEqual([]);
  });
});
