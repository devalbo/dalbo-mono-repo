import { suiteStartingSchema } from "dalbo-shared-dalbo-folder";
import { describe, expect, it } from "vitest";
import { gotLine } from "#src/pool/said.ts";

/** What a suite says of its workers as it starts (slice-031h). */

const { package: name, tests, workspace } = suiteStartingSchema.shape;
const UNIT = {
  package: name.parse("dalbo"),
  tests: tests.parse("unit"),
  workspace: workspace.parse("a-repo"),
};

describe("what a suite says", () => {
  it.each([
    [4, 13, "vitest-preset: 4 of 13 workers for a-repo dalbo:unit"],
    [1, 1, "vitest-preset: 1 of 1 worker for a-repo dalbo:unit"],
  ])("is how many workers it got, of how many, and for what: %i of %i", (workers, inAll, line) => {
    // Act, Assert
    expect(gotLine(workers, inAll, UNIT)).toBe(line);
  });
});
