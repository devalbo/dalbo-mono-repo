import { describe, expect, it } from "vitest";
import type { SliceState } from "dalbo-facts";
import { landingOf } from "#src/facts/landing/landing.ts";
import type { Landing, LandingStep, OnSlice, Whole } from "#src/facts/landing/landing.contract.ts";
import { BRANCH, keptIn, MAIN, PARENT, PARENT_BRANCH, wayBy, workIn } from "./asked.ts";
import type { BranchAt } from "dalbo-version-control";

/** The landing rule, each row of slice-059's table (Design 3), with the way it goes to its answer. */

const ALL_THERE: OnSlice = {
  slice: PARENT,
  landing: { is: "landed-on-main", whole: "all-there" },
};
const BUILDING: OnSlice = {
  slice: PARENT,
  landing: { is: "being-built", branch: PARENT_BRANCH },
};
const EVERY_WORK: readonly (BranchAt | null)[] = [
  null,
  "gone",
  "nothing-yet",
  "own-work",
  "on-main",
  "on-started-on",
];

describe("a slice dropped", () => {
  it.each(EVERY_WORK)("is dropped, whatever its branch has: %s", (at) => {
    // Act
    const found = landingOf(keptIn("dropped", at), at, BUILDING);

    // Assert
    expect(found).toStrictEqual({ landing: { is: "dropped" }, by: wayBy("dropped", []) });
  });
});

describe("a slice said to be landed on main", () => {
  const rows: readonly (readonly [BranchAt | null, Whole])[] = [
    [null, "not-known"],
    ["gone", "not-known"],
    ["nothing-yet", "all-there"],
    ["on-main", "all-there"],
    ["own-work", "more-since"],
    ["on-started-on", "more-since"],
  ];

  it.each(rows)("is on main, its branch's work %s: %s", (at, whole) => {
    // Act
    const found = landingOf(keptIn("landed-on-main", at), at, BUILDING);

    // Assert
    expect(found).toStrictEqual({
      landing: { is: "landed-on-main", whole },
      by: wayBy("landed-on-main", [{ asked: "where-is-work-said-on-main", got: workIn(at) }]),
    });
  });
});

/** The way of one said to be landed on its parent, then `rest`. */
const onParent = (at: BranchAt | null, rest: readonly LandingStep[]) =>
  wayBy("landed-on-parent", [{ asked: "where-is-work-said-on-parent", got: workIn(at) }, ...rest]);

describe("a slice said to be landed on its parent, by its own branch", () => {
  const rows: readonly (readonly [BranchAt, Landing])[] = [
    ["on-main", { is: "landed-on-main", whole: "all-there" }],
    ["own-work", { is: "landed-on-slice", on: PARENT, whole: "more-since" }],
  ];

  it.each(rows)("is told by its work alone, %s: %j", (at, landing) => {
    // Act
    const landed = landingOf(keptIn("landed-on-parent", at), at, ALL_THERE);
    const building = landingOf(keptIn("landed-on-parent", at), at, BUILDING);

    // Assert
    expect(landed).toStrictEqual({ landing, by: onParent(at, []) });
    expect(building).toStrictEqual(landed);
  });
});

const BY_THE_OTHER: readonly (readonly [BranchAt | null, Whole])[] = [
  [null, "not-known"],
  ["gone", "not-known"],
  ["nothing-yet", "all-there"],
  ["on-started-on", "all-there"],
];
const ELSEWHERE: readonly OnSlice["landing"][] = [
  null,
  { is: "purpose", of: PARENT },
  { is: "not-started" },
  { is: "branch-unknown" },
  { is: "branch-not-there", branch: PARENT_BRANCH },
  { is: "being-built", branch: PARENT_BRANCH },
  { is: "merged-still-open", branch: PARENT_BRANCH, line: MAIN },
  { is: "landed-on-main", whole: "more-since" },
  { is: "landed-on-slice", on: PARENT, whole: "all-there" },
  { is: "dropped" },
];

describe("a slice said to be landed on its parent, by the slice it's on", () => {
  const onMain: readonly Whole[] = ["all-there", "not-known"];

  it.each(BY_THE_OTHER)("is on main where that one is, its work %s: %s", (at, whole) => {
    // Act
    const found = onMain.map((of) =>
      landingOf(keptIn("landed-on-parent", at), at, {
        slice: PARENT,
        landing: { is: "landed-on-main", whole: of },
      }),
    );

    // Assert
    const by = onParent(at, [{ asked: "has-the-slice-it-is-on-landed-on-main", got: "yes" }]);
    const expected = { landing: { is: "landed-on-main", whole }, by };
    expect(found).toStrictEqual([expected, expected]);
  });

  it.each(BY_THE_OTHER)("is on that slice's branch anywhere else, its work %s: %s", (at, whole) => {
    // Act
    const found = ELSEWHERE.map((landing) =>
      landingOf(keptIn("landed-on-parent", at), at, { slice: PARENT, landing }),
    );

    // Assert
    const by = onParent(at, [{ asked: "has-the-slice-it-is-on-landed-on-main", got: "no" }]);
    const expected = { landing: { is: "landed-on-slice", on: PARENT, whole }, by };
    expect(found).toStrictEqual(ELSEWHERE.map(() => expected));
  });
});

/** The rule asked of one said to be landed on its parent, with no slice it's on. */
const askedAtTheTop = () => landingOf(keptIn("landed-on-parent", null), null, null);

/** The rule asked of one with a start kept, git never asked of its branch. */
const askedWithoutGit = () => landingOf(keptIn("building", "own-work"), null, null);

describe("a slice with a start kept and git not asked of it", () => {
  it("is thrown, naming it: whoever asks the rule asks git first", () => {
    // Act, Assert
    expect(askedWithoutGit).toThrow("slice-023b");
  });
});

describe("a slice at the top said to be landed on its parent", () => {
  it("is thrown, naming it: no command lets it be said", () => {
    // Act, Assert
    expect(askedAtTheTop).toThrow("slice-023b");
  });
});

describe("a slice still open", () => {
  const OPEN: readonly (SliceState | null)[] = ["planned", "backlog", null];
  const works: readonly (readonly [BranchAt, Landing])[] = [
    ["gone", { is: "branch-not-there", branch: BRANCH }],
    ["nothing-yet", { is: "being-built", branch: BRANCH }],
    ["own-work", { is: "being-built", branch: BRANCH }],
    ["on-main", { is: "merged-still-open", branch: BRANCH, line: MAIN }],
    ["on-started-on", { is: "merged-still-open", branch: BRANCH, line: PARENT_BRANCH }],
  ];

  it("is not started with no start kept, planned, in the backlog or with nothing said", () => {
    // Act
    const found = OPEN.map((state) => landingOf(keptIn(state, null), null, BUILDING));

    // Assert
    const by = wayBy("open", [{ asked: "is-a-start-kept-of-one-open", got: "no" }]);
    expect(found).toStrictEqual(OPEN.map(() => ({ landing: { is: "not-started" }, by })));
  });

  it("has a branch nobody can tell with no start kept, said to be building", () => {
    // Act
    const found = landingOf(keptIn("building", null), null, BUILDING);

    // Assert
    const by = wayBy("building", [{ asked: "is-a-start-kept-of-one-building", got: "no" }]);
    expect(found).toStrictEqual({ landing: { is: "branch-unknown" }, by });
  });

  it.each(works)("is told by its branch once started, its work %s: %j", (at, landing) => {
    // Act
    const open = OPEN.map((state) => landingOf(keptIn(state, at), at, ALL_THERE));
    const building = landingOf(keptIn("building", at), at, ALL_THERE);

    // Assert
    const work: LandingStep = { asked: "where-is-open-work", got: at };
    const asOpen = wayBy("open", [{ asked: "is-a-start-kept-of-one-open", got: "yes" }, work]);
    const asBuilding = wayBy("building", [
      { asked: "is-a-start-kept-of-one-building", got: "yes" },
      work,
    ]);
    expect(open).toStrictEqual(OPEN.map(() => ({ landing, by: asOpen })));
    expect(building).toStrictEqual({ landing, by: asBuilding });
  });
});
