import { describe, expect, it } from "vitest";
import { sliceIdSchema, sliceStateSchema } from "dalbo-facts";
import { noLongerToCome } from "../../../src/views/noLongerToCome.ts";
import { namesToComeSchema } from "../../../src/views/notBuilt.contract.ts";

/** QUAL-04 (slice-041): the daily's part 22, each thing said to be still to come whose slice isn't open. */

const naming = (...rows: readonly (readonly [slice: string, by: string])[]) =>
  rows.map(([slice, by]) => namesToComeSchema.parse({ slice, by }));
const there = (slices: Readonly<Record<string, string | null>>) =>
  new Map(
    Object.entries(slices).map(([slice, state]) => [
      sliceIdSchema.parse(slice),
      sliceStateSchema.nullable().parse(state),
    ]),
  );

const TEST = "view.feature:12 not-built:slice-020";

describe("what's said to be still to come", () => {
  it.each([null, "planned", "backlog", "building", "landed-on-parent"])(
    "is right while its slice is open: %s",
    (state) => {
      expect(noLongerToCome(naming(["slice-020", TEST]), there({ "slice-020": state }))).toEqual(
        [],
      );
    },
  );

  it.each(["landed-on-main", "dropped"])("is a finding once its slice is %s", (why) => {
    expect(noLongerToCome(naming(["slice-020", TEST]), there({ "slice-020": why }))).toEqual([
      { slice: "slice-020", by: TEST, why },
    ]);
  });

  it("is a finding where there's no such slice, one with a longer name beside it", () => {
    const slices = there({ "slice-020a": "building" });
    expect(noLongerToCome(naming(["slice-020", TEST]), slices)).toEqual([
      { slice: "slice-020", by: TEST, why: "not-there" },
    ]);
  });

  it("is each said, two of one slice both, a blocked test and the list's own with them", () => {
    const named = naming(
      ["slice-020", TEST],
      ["slice-002e", "slice-start.feature:40 blocked-by:slice-002e"],
      ["slice-020", "the list: WAITS FOR"],
      ["slice-002c", "the list: APPROVED"],
    );
    const slices = there({
      "slice-020": "landed-on-main",
      "slice-002e": null,
      "slice-002c": "dropped",
    });
    expect(noLongerToCome(named, slices).map(({ by, why }) => `${by}: ${why}`)).toEqual([
      `${TEST}: landed-on-main`,
      "the list: WAITS FOR: landed-on-main",
      "the list: APPROVED: dropped",
    ]);
  });
});
