import { describe, expect, it } from "vitest";
import { placeOf } from "#src/daily/testsKept/place.ts";
import { fileAt } from "#tests/helpers/tagged.ts";

/** Where tests are counted together: a package's folder, or the features' (slice-047f). */

describe("a test's place", () => {
  it.each([
    { file: "packages/dalbo/tests/unit/docs/a.test.ts", place: "packages/dalbo" },
    { file: "packages/facts/shared-test/a.ts", place: "packages/facts" },
    { file: "docs/dalbo/features/a.feature", place: "docs/dalbo/features" },
    { file: "docs/dalbo/features/stress/a.feature", place: "docs/dalbo/features" },
    // A package's own folder called features is the package's.
    { file: "packages/dalbo/tests/unit/features/a.test.ts", place: "packages/dalbo" },
  ])("of $file is $place", ({ file, place }) => {
    // Arrange
    const test = fileAt(file);

    // Act
    const found = placeOf(test);

    // Assert
    expect(found).toBe(place);
  });

  it.each(["tests/a.test.ts", "a.test.ts"])("is something, outside both: %s", (file) => {
    // Arrange
    const test = fileAt(file);

    // Act
    const found = placeOf(test);

    // Assert
    expect(found).not.toBe("");
  });
});
