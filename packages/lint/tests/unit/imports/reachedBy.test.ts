import { shownWords } from "dalbo-brands";
import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { reachedBy } from "#src/imports/reachedBy.ts";

/** Where an import goes, by a dot or by name: the one way a rule finds out (slice-051's contract, `ReachedBy`). */

const FROM = repoPathSchema.parse("packages/toy/src/game/play.ts");

const REACHES = [
  { by: "a file beside it", source: "./deal.ts", file: "packages/toy/src/game/deal.ts" },
  { by: "a subfolder", source: "./cards/ace.ts", file: "packages/toy/src/game/cards/ace.ts" },
  { by: "a folder up", source: "../lobby/seat.ts", file: "packages/toy/src/lobby/seat.ts" },
  { by: "`#src`", source: "#src/lobby/seat.ts", file: "packages/toy/src/lobby/seat.ts" },
  {
    by: "`#tests`",
    source: "#tests/helpers/seat.ts",
    file: "packages/toy/tests/helpers/seat.ts",
  },
  {
    by: "`#shared-test`",
    source: "#shared-test/index.ts",
    file: "packages/toy/shared-test/index.ts",
  },
  { by: "`#bin`", source: "#bin/play.ts", file: "packages/toy/bin/play.ts" },
  {
    by: "two folders up, to `bin`",
    source: "../../bin/play.ts",
    file: "packages/toy/bin/play.ts",
  },
];

describe("the file an import reaches", () => {
  it.each(REACHES)("is found by $by", ({ source, file }) => {
    // Act
    const reached = reachedBy(FROM, shownWords(source));

    // Assert
    expect(reached).toBe(file);
  });

  it.each([
    "zod",
    "node:fs",
    "dalbo-facts",
    "dalbo-facts/shared-test",
    "../../../facts/src/index.ts",
  ])("is none of this package's for %s", (source) => {
    // Act
    const reached = reachedBy(FROM, shownWords(source));

    // Assert
    expect(reached).toBeNull();
  });

  it("is in the package of the file that asks, where two packages have the same path", () => {
    // Arrange
    const other = repoPathSchema.parse("packages/other/tests/unit/a.test.ts");

    // Act
    const reached = reachedBy(other, shownWords("#src/lobby/seat.ts"));

    // Assert
    expect(reached).toBe("packages/other/src/lobby/seat.ts");
  });
});
