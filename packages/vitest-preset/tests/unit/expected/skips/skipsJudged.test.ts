import { shownWords } from "dalbo-brands";
import type { NotForThisRun } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import {
  type Ended,
  endedSchema,
  type testInRunSchema,
} from "#src/expected/skipsItself.contract.ts";
import { skipsJudged, skipsSaid } from "#src/expected/skipsItself.ts";

/** What's judged and said of a run's skips, by the plain functions (src/expected/skipsItself.ts; slice-040b). */

type Given = z.input<typeof testInRunSchema>;
const A: Given = { project: "unit", file: "a.test.ts", test: "a", tags: [] };
const ended = (is: "passed" | "failed" | "skipped-itself", given?: Partial<Given>): Ended =>
  endedSchema.parse({ is, test: { ...A, ...given } });
const byTag = (tag: Given["test"]): Ended =>
  endedSchema.parse({ is: "skipped-by-tag", test: { ...A, tags: [tag] }, tag });
/** One called "later" is for another run, by what this package calls tries. */
const notFor: NotForThisRun = ({ test }) => (test === "later" ? shownWords("tries") : null);

describe("skipsJudged", () => {
  it("refuses one that skipped itself unsaid, then one that passed though it isn't for this run", () => {
    // Act
    const { refused } = skipsJudged(notFor, [
      ended("passed", { test: "later" }),
      ended("passed"),
      ended("skipped-itself"),
    ]);

    // Assert
    expect(refused).toStrictEqual([
      "  unit: a.test.ts > a: it skipped itself, and nothing beside it says so",
      "  unit: a.test.ts > later: it passed, and what's beside it says that it isn't for this run: tries",
    ]);
  });

  it("leaves one that failed to fail by itself, for this run or not", () => {
    // Act, Assert
    expect(
      skipsJudged(notFor, [ended("failed"), ended("failed", { test: "later" })]),
    ).toStrictEqual({ refused: [], skipped: [], notForThisRun: [] });
  });
});

describe("what skipsJudged counts", () => {
  it("has the deliberate skips apart from another run's, each in the order of its words", () => {
    // Act
    const { refused, skipped, notForThisRun } = skipsJudged(notFor, [
      ...[
        "blocked-by:slice-020",
        "test-phase:by-hand",
        "blocked-by:item-3",
        "test-type:stress",
      ].map((tag) => byTag(tag)),
      byTag("test-phase:daily+"),
      byTag("blocked-by:slice-020"),
      ended("skipped-itself", { test: "later" }),
      ended("skipped-itself", { test: "later" }),
    ]);

    // Assert
    expect(refused).toStrictEqual([]);
    expect(skipped).toStrictEqual([
      { written: "blocked-by:item-3", tests: 1 },
      { written: "blocked-by:slice-020", tests: 2 },
      { written: "test-phase:by-hand", tests: 1 },
    ]);
    expect(notForThisRun).toStrictEqual([
      { written: "test-phase:daily+", tests: 1 },
      { written: "test-type:stress", tests: 1 },
      { written: "tries", tests: 2 },
    ]);
  });
});

describe("skipsSaid", () => {
  it("is a line for each list that has any, and none for one that hasn't", () => {
    // Arrange
    const both = skipsJudged(notFor, [
      byTag("blocked-by:slice-002e"),
      byTag("blocked-by:item-3"),
      ended("skipped-itself", { test: "later" }),
    ]);

    // Act, Assert
    expect(skipsSaid(both)).toStrictEqual([
      "skipped, as written beside them: 1 by blocked-by:item-3, 1 by blocked-by:slice-002e",
      "not for this run: 1 by tries",
    ]);
    expect(skipsSaid({ ...both, skipped: [] })).toStrictEqual(["not for this run: 1 by tries"]);
    expect(skipsSaid({ skipped: [], notForThisRun: [] })).toStrictEqual([]);
  });
});
