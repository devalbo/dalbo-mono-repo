import { testInRunSchema } from "dalbo-vitest-preset";
import { afterEach, describe, expect, it, vi } from "vitest";
import { rowNotForThisRun } from "#tests/helpers/notForThisRun.ts";
import type { StepWord } from "#tests/helpers/owed/words.ts";

/** Which rows of what each store owes a run doesn't do, by the tries in their title (slice-040b, Design 5). */

const FEATURE = "Feature: What every store on disk owes";
const row = (title: StepWord) =>
  testInRunSchema.parse({
    project: "integration",
    file: "tests/features/stores-on-disk.feature",
    test: `${FEATURE} > Scenario Outline: ${title}: A write is kept whole > ${title}`,
    tags: [],
  });

describe("a row", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    ["the first try's", "sqlite", [null, null, null, null]],
    ["a whole run's", "sqlite and evolu, tries 2 to 6", ["tries", "tries", null, null]],
    ["a daily's", "json, tries 22 to 31", ["tries", "tries", "tries", null]],
  ])("is for the runs that do its tries: %s", (_whose, title, wanted) => {
    // Act
    const answers = ["quick", "check", "whole", "daily"].map((run) => {
      vi.stubEnv("DALBO_TEST_RUN", run);
      return rowNotForThisRun(row(title));
    });

    // Assert
    expect(answers).toStrictEqual(wanted);
  });
});
