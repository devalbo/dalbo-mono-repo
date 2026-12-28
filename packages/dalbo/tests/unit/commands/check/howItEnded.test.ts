import { describe, expect, it } from "vitest";
import { howItEnded } from "#src/commands/check/howItEnded.ts";
import {
  begins,
  checkEnded,
  ended,
  stageBegan,
  stageEnded,
  unchanged,
} from "#tests/helpers/across/checks/checksTold.ts";

/** How a run of checks came out, by its program's exit and what it told (slice-003a4, Design 2). */

const WHOLE = [begins({}), stageBegan({}), checkEnded({}), stageEnded({}), ended(true)];
const NO_END = "it didn't say, last and once, that it ended";
const NO_BEGINNING = "it didn't say, first and once, what it runs";

/** Each told with one thing of a pass missing, and what's said of it. */
const LESS = [
  { why: NO_BEGINNING, told: [] },
  {
    why: NO_BEGINNING,
    told: [stageBegan({}), begins({}), checkEnded({}), stageEnded({}), ended(true)],
  },
  { why: NO_BEGINNING, told: [begins({}), ...WHOLE] },
  { why: NO_END, told: WHOLE.slice(0, -1) },
  { why: NO_END, told: [...WHOLE, ended(true)] },
  { why: NO_END, told: [...WHOLE, checkEnded({})] },
  { why: "it said that it failed", told: [...WHOLE.slice(0, -1), ended(false)] },
  {
    why: "format was in no stage that began",
    told: [begins({ runs: ["lint", "format"] }), ...WHOLE.slice(1)],
  },
  {
    why: "static didn't begin once and end once",
    told: [begins({}), stageBegan({}), checkEnded({}), ended(true)],
  },
  {
    why: "tests didn't begin once and end once",
    told: [...WHOLE.slice(0, -1), stageEnded({ stage: "tests" }), ended(true)],
  },
  {
    why: "static had a check that failed",
    told: [begins({}), stageBegan({}), checkEnded({}), stageEnded({ passed: false }), ended(true)],
  },
  {
    why: "static had a check that failed",
    told: [
      begins({}),
      stageBegan({}),
      checkEnded({}),
      stageEnded({ failed: ["lint"] }),
      ended(true),
    ],
  },
  {
    why: "lint was given no result",
    told: [begins({}), stageBegan({}), stageEnded({}), ended(true)],
  },
  {
    why: "lint didn't pass",
    told: [...WHOLE.slice(0, 3), checkEnded({ how: "failed" }), stageEnded({}), ended(true)],
  },
  {
    why: "lint didn't pass",
    told: [
      begins({}),
      stageBegan({}),
      checkEnded({ how: "not-known" }),
      stageEnded({}),
      ended(true),
    ],
  },
];

describe("a run whose program ended well", () => {
  it("passed, where all that a pass has was told", () => {
    // Act, Assert
    expect(howItEnded(0, WHOLE)).toStrictEqual({ is: "passed", partial: false });
  });

  it("passed in part, where it left a check out", () => {
    // Arrange
    const [, ...rest] = WHOLE;

    // Act
    const how = howItEnded(0, [begins({ leavesOut: ["format"] }), ...rest]);

    // Assert
    expect(how).toStrictEqual({ is: "passed", partial: true });
  });

  it.each(LESS)("disagrees where less than that was: $why", ({ why, told }) => {
    // Act, Assert
    expect(howItEnded(0, told)).toStrictEqual({ is: "disagrees", why });
  });
});

const NOT_ALONE = "it said that nothing had changed, and more than that or an exit that isn't 0";

describe("a run that had nothing to run", () => {
  it("is as it was told, where it was told alone and the program ended well", () => {
    // Act, Assert
    expect(howItEnded(0, [unchanged()])).toStrictEqual(unchanged());
  });

  it.each([
    { with: "a whole run", exited: 0, told: [...WHOLE, unchanged()] },
    { with: "itself again", exited: 0, told: [unchanged(), unchanged()] },
    { with: "an exit of 1", exited: 1, told: [unchanged()] },
    { with: "a signal", exited: null, told: [unchanged()] },
  ])("disagrees with $with", ({ exited, told }) => {
    // Act, Assert
    expect(howItEnded(exited, told)).toStrictEqual({ is: "disagrees", why: NOT_ALONE });
  });
});

describe("a run whose program didn't end well", () => {
  it.each([1, null])("disagrees where it said that it passed, by its exit of %s", (exited) => {
    // Act, Assert
    expect(howItEnded(exited, WHOLE)).toStrictEqual({
      is: "disagrees",
      why: "it said that it passed, and its exit isn't 0",
    });
  });

  it("failed in the stage that said so, with the checks it named", () => {
    // Arrange
    const passed = [stageBegan({}), checkEnded({}), stageEnded({})];
    const failed = [
      stageBegan({ stage: "tests", runs: ["unit"] }),
      stageEnded({ stage: "tests", passed: false, failed: ["unit"] }),
    ];

    // Act
    const how = howItEnded(1, [begins({}), ...passed, ...failed, ended(false)]);

    // Assert
    expect(how).toStrictEqual({ is: "failed", stage: "tests", failed: ["unit"] });
  });

  it("failed in the stage it was in, where it was ended there", () => {
    // Arrange
    const within = [stageBegan({ stage: "tests", runs: ["unit"] })];

    // Act
    const how = howItEnded(null, [...WHOLE.slice(0, -1), ...within]);

    // Assert
    expect(how).toStrictEqual({ is: "failed", stage: "tests", failed: [] });
  });

  it("failed in no stage, where it said nothing", () => {
    // Act, Assert
    expect(howItEnded(2, [])).toStrictEqual({ is: "failed", stage: null, failed: [] });
  });
});
