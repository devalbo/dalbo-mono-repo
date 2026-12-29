import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { usesIn } from "#src/partRules/found.ts";
import { lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { pathsOf } from "#tests/helpers/fakePorts.ts";
import { A, NAMES, untold, used } from "./asked.ts";
import { foundOnEach, linted } from "./linted.ts";
import { BY_NAME, LET_BY, NOT_TOLD } from "./ways.ts";

/** Each way a file can use a package, found by the real lint (slice-063, Validation's first and third). */

describe("each way a file can use a package", () => {
  it.each([
    ["by its name", BY_NAME],
    ["that can't be told", NOT_TOLD],
    ["that isn't looked at", LET_BY],
  ])(
    "is found by the lint for what it is, each by itself: one %s",
    (_name, ways) => {
      // Act, Assert
      expect(foundOnEach(ways)).toStrictEqual(ways);
    },
    PROGRAM_LIMIT_MS,
  );
});

describe("a finding with no place", () => {
  it("isn't believed, since which line it's on can't be said", () => {
    // Arrange
    const printed = lintOutputSchema.parse(
      JSON.stringify({
        diagnostics: [
          { message: "worked-out", code: "parts(what-it-uses)", filename: A, labels: [] },
        ],
        number_of_files: 1,
        number_of_rules: 2,
      }),
    );

    // Act
    const read = usesIn(printed, pathsOf(A), NAMES);

    // Assert
    expect(read).toMatchObject({ is: "not-read", report: { exit: 2 } });
  });
});

describe("what the lint finds a file uses", () => {
  it(
    "names the package, whichever it is of this repo's, and the line",
    () => {
      // Act
      const read = linted({
        [A]: 'import "dalbo-limits";\n\nimport "dalbo-facts/shared-test";\nimport(a);\n',
      });

      // Assert
      expect(read).toStrictEqual({
        is: "read",
        found: [used(A, "dalbo-limits", 1), used(A, "dalbo-facts", 3), untold(A, 4, "worked-out")],
      });
    },
    PROGRAM_LIMIT_MS,
  );

  it(
    "isn't believed where a file doesn't parse",
    () => {
      // Act
      const read = linted({ [A]: "import {" });

      // Assert
      expect(read).toMatchObject({ is: "not-read", report: { exit: 2 } });
    },
    PROGRAM_LIMIT_MS,
  );
});
