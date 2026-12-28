import { describe, expect, it } from "vitest";
import { sliceIdSchema } from "dalbo-facts";
import type { z } from "zod";
import { landingSchema } from "#src/facts/landing/landing.contract.ts";
import { noLongerToCome } from "#src/facts/notBuilt/noLongerToCome.ts";
import { namesToComeSchema } from "#src/facts/notBuilt/notBuilt.contract.ts";

/** QUAL-04 (slice-041): the daily's part 22, each test whose tag names a slice that isn't open, by slice-059's answer. What the list names is `notBuiltYet`'s. */

type Named = z.input<typeof namesToComeSchema>;
type Got = z.input<typeof landingSchema>;

const naming = (...rows: readonly (readonly [slice: Named["slice"], by: Named["by"]])[]) =>
  rows.map(([slice, by]) => namesToComeSchema.parse({ slice, by }));
const there = (...slices: readonly (readonly [slice: Named["slice"], landing: Got])[]) =>
  new Map(
    slices.map(([slice, landing]) => [sliceIdSchema.parse(slice), landingSchema.parse(landing)]),
  );

const TEST = "view.feature:12 not-built:slice-020";
const BRANCH = "slice-020-next";

describe("what's said to be still to come", () => {
  it.each<Got>([
    { is: "not-started" },
    { is: "branch-unknown" },
    { is: "branch-not-there", branch: BRANCH },
    { is: "being-built", branch: BRANCH },
    { is: "landed-on-slice", on: "slice-019", whole: "all-there" },
    { is: "merged-still-open", branch: BRANCH, line: "slice-019-views" },
  ])("is right while its slice isn't on main: $is", (landing) => {
    // Arrange
    const landings = there(["slice-020", landing]);

    // Act
    const found = noLongerToCome(naming(["slice-020", TEST]), landings);

    // Assert
    expect(found).toStrictEqual([]);
  });

  it.each<Got>([
    { is: "landed-on-main", whole: "all-there" },
    { is: "landed-on-main", whole: "more-since" },
    { is: "landed-on-main", whole: "not-known" },
    { is: "merged-still-open", branch: BRANCH, line: "main" },
    { is: "dropped" },
  ])("is a finding once its slice is on main, or dropped: $is", (landing) => {
    // Arrange
    const landings = there(["slice-020", landing]);

    // Act
    const found = noLongerToCome(naming(["slice-020", TEST]), landings);

    // Assert
    expect(found).toStrictEqual([{ slice: "slice-020", by: TEST, why: landing.is }]);
  });
});

describe("those named, each looked up by its slice", () => {
  it("is a finding where there's no such slice, one with a longer name beside it", () => {
    // Arrange
    const landings = there(["slice-020a", { is: "being-built", branch: "slice-020a-next" }]);

    // Act
    const found = noLongerToCome(naming(["slice-020", TEST]), landings);

    // Assert
    expect(found).toStrictEqual([{ slice: "slice-020", by: TEST, why: "not-there" }]);
  });

  it("is each said, two of one slice both, a blocked test with them", () => {
    // Arrange
    const named = naming(
      ["slice-020", TEST],
      ["slice-002e", "slice-start.feature:40 blocked-by:slice-002e"],
      ["slice-020", "next.feature:7 not-built:slice-020"],
      ["slice-002c", "approve.feature:9 not-built:slice-002c"],
    );
    const landings = there(
      ["slice-020", { is: "landed-on-main", whole: "all-there" }],
      ["slice-002e", { is: "not-started" }],
      ["slice-002c", { is: "dropped" }],
    );

    // Act
    const found = noLongerToCome(named, landings);

    // Assert
    expect(found.map(({ by, why }) => `${by}: ${why}`)).toStrictEqual([
      `${TEST}: landed-on-main`,
      "next.feature:7 not-built:slice-020: landed-on-main",
      "approve.feature:9 not-built:slice-002c: dropped",
    ]);
  });
});
