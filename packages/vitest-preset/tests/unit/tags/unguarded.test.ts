import { describe, expect, it } from "vitest";
import { tagFaults } from "#src/tags/faults.ts";
import { carrying, commandsOf, filesOf } from "#tests/helpers/tagged.ts";

/** What a planted fault got past slice-040a's tests by (cl-rv1's review). In `vitest-preset/tests/unit/tags/`. */

describe("a fault planted by the review", () => {
  it("an ID in three places is said at each later one, naming the first", () => {
    // Arrange
    const first = "docs/dalbo/features/a.feature";
    const second = "docs/dalbo/features/b.feature";
    const third = "docs/dalbo/features/c.feature";
    const scenario = [carrying("scenario", 3, ["test-id:AB-01"], [1])];
    const files = { [first]: scenario, [second]: scenario, [third]: scenario };

    // Act
    const faults = tagFaults(filesOf(files), commandsOf("slices"), []);

    // Assert
    expect(faults.map(({ file, code, also }) => [file, code, also?.file])).toStrictEqual([
      [second, "ID_TWICE", first],
      [third, "ID_TWICE", first],
    ]);
  });
});
