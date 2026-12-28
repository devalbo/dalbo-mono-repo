import { describe, expect, it } from "vitest";
import { holesStanding, NOT_BUILT_YET } from "../../../../src/pages/views/roadmapHoles.ts";
import { broughtSaid } from "../../../../src/pages/views/roadmapPrinted.ts";
import { roadmapHoleColumnSchema } from "../../../../src/pages/views/view.contract.ts";
import { factsOf, type Given } from "./asked.ts";

/** ROAD-04 (slice-039, Design 4): where what brings a column stands, by its row and never its name. */

/** slice-020's own row in dalbo's store, by which it's known. */
const ID = "J1KCk2yKfIKHmmzPuHF0Yw";
const waitsFor = (...given: readonly Given[]) =>
  holesStanding(NOT_BUILT_YET, factsOf(...given))
    .filter(({ column }) => column === "WAITS FOR")
    .map((hole) => broughtSaid(hole));

describe("what brings a column", () => {
  it.each([
    ["open", [{ slice: "slice-020", id: ID }], "slice-020"],
    [
      "landed on its parent",
      [{ slice: "slice-020", id: ID, state: "landed-on-parent" }],
      "slice-020",
    ],
    [
      "on main",
      [{ slice: "slice-020", id: ID, state: "landed-on-main" }],
      "slice-020, landed: overdue",
    ],
    [
      "dropped",
      [{ slice: "slice-020", id: ID, state: "dropped" }],
      "slice-020, dropped: no slice brings it",
    ],
    ["not in this store", [], "slice-020"],
    [
      "not in this store, which has another of its name",
      [{ slice: "slice-020", state: "landed-on-main" }],
      "slice-020",
    ],
  ])("is said as it stands: %s", (_where, given, said) => {
    // Act, Assert
    expect(waitsFor(...given)).toEqual([said]);
  });

  it("is a backlog item where no slice does yet", () => {
    // Act
    const order = holesStanding(NOT_BUILT_YET, factsOf()).filter(
      ({ column }) => column === "ORDER",
    );

    // Assert
    expect(order).toMatchObject([{ stands: "no-slice" }]);
    expect(order.map((hole) => broughtSaid(hole))).toStrictEqual(["no slice yet: item 101"]);
  });

  it("is listed once for each column, in the order they're printed", () => {
    // Assert
    expect(NOT_BUILT_YET.map(({ column }) => column)).toEqual(roadmapHoleColumnSchema.options);
  });
});
