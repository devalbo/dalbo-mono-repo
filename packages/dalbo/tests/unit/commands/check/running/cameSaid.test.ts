import { describe, expect, it } from "vitest";
import { shownWords } from "dalbo-brands";
import {
  checkNamedSchema,
  exitedSchema,
  runShownSchema,
} from "#src/commands/check/dalboCheck.contract.ts";
import { cameSaid } from "#src/commands/check/running/cameSaid.ts";

/** What dalbo says once the checks have run (slice-003a4, Designs 2, 4 and 6). */

const PASSED = {
  exited: exitedSchema.parse(0),
  how: runShownSchema.parse({ is: "passed", partial: false }),
  leftOut: [],
  stoodOn: null,
  not: [],
};

describe("what's said once the checks have run", () => {
  it("is nothing where they passed whole and it's recorded", () => {
    // Act, Assert
    expect(cameSaid(PASSED)).toStrictEqual([]);
  });

  it("is that it's a part, with each check it left out", () => {
    // Arrange
    const leftOut = ["types", "unit-tests"].map((name) => checkNamedSchema.parse(name));

    // Act, Assert
    expect(cameSaid({ ...PASSED, leftOut })).toStrictEqual([
      "dalbo: a part of the step, and no pass of it: left out types, unit-tests",
    ]);
  });

  it("is how its exit and its words differ", () => {
    // Arrange
    const how = runShownSchema.parse({ is: "disagrees", why: "it exited 0 and told nothing" });

    // Act, Assert
    expect(cameSaid({ ...PASSED, how, leftOut: null })).toStrictEqual([
      "dalbo: not a pass: it exited 0 and told nothing",
    ]);
  });

  it("is each part that isn't recorded, and why", () => {
    // Arrange
    const why = shownWords("ENOSPC");

    // Act
    const said = cameSaid({
      ...PASSED,
      not: [
        { part: "stages", why },
        { part: "checks", why },
        { part: "end", why },
      ],
    });

    // Assert
    expect(said).toStrictEqual([
      "dalbo: its stages aren't all recorded: ENOSPC",
      "dalbo: its checks' results aren't all recorded: ENOSPC",
      "dalbo: its end isn't recorded: ENOSPC",
    ]);
  });
});
