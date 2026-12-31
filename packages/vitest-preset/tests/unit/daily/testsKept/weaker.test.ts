import { describe, expect, it } from "vitest";
import { compare, inFile, kept, NOTHING } from "#tests/helpers/keptTests.ts";

/** A test that's there still, and at another level, run by fewer runs, or on other stores (slice-047f, Design 7). */

const FILE = "packages/dalbo/tests/integration/a.test.ts";
const OTHER = "packages/dalbo/tests/integration/b.test.ts";
const [FIRST, SECOND, THIRD] = [
  "packages/dalbo/tests/a/1.test.ts",
  "packages/dalbo/tests/a/2.test.ts",
  "packages/dalbo/tests/a/3.test.ts",
];
const STRESS = "packages/dalbo/tests/stress/a.test.ts";
type Level = NonNullable<Parameters<typeof kept>[1]>;
const both: Level = { type: "integration", setup: "each" };

const WEAKER: readonly (readonly [was: Level, now: Level])[] = [
  [{ runs: "check+" }, { runs: "daily+" }],
  [{ runs: "quick+" }, { runs: "check+" }],
  [{ runs: "daily+" }, { runs: "by-hand" }],
  [{ runs: "check+" }, { runs: "blocked" }],
  [{ runs: "by-hand" }, { runs: "blocked" }],
  [{ setup: "each" }, { setup: "sqlite-only" }],
  // More stores or fewer, any other is said: how many each means isn't the preset's to know.
  [{ setup: "sqlite-only" }, { setup: "each" }],
  [{ type: "integration" }, { type: "unit" }],
  // Run by more, but at another level.
  [{ runs: "daily+" }, { type: "unit" }],
];
const STRONGER: readonly (readonly [was: Level, now: Level])[] = [
  [{ runs: "daily+" }, { runs: "check+" }],
  [{ runs: "check+" }, { runs: "quick+" }],
  [{ runs: "by-hand" }, { runs: "daily+" }],
  [{ runs: "blocked" }, { runs: "check+" }],
];

describe("a test that's there still", () => {
  it.each(WEAKER)("is named as weaker, with what it was and is: %j to %j", (was, now) => {
    // Arrange
    const [before, after] = [kept("one", { ...both, ...was }), kept("one", { ...both, ...now })];

    // Act
    const compared = compare([inFile(FILE, before)], [inFile(FILE, after)]);

    // Assert
    expect(compared).toStrictEqual({
      ...NOTHING,
      weaker: [{ was: { file: FILE, test: before }, now: { file: FILE, test: after } }],
    });
  });

  it.each(STRONGER)("isn't, run by more runs and else as it was: %j to %j", (was, now) => {
    // Arrange
    const [before, after] = [kept("one", was), kept("one", now)];

    // Act
    const compared = compare([inFile(FILE, before)], [inFile(FILE, after)]);

    // Assert
    expect(compared).toStrictEqual(NOTHING);
  });

  it("is moved and weaker both, from integration/ to stress/, and nothing is fewer", () => {
    // Arrange
    const was = kept("one", both);
    const now = kept("one", { ...both, type: "stress", runs: "daily+" });

    // Act
    const compared = compare([inFile(FILE, was)], [inFile(STRESS, now)]);

    // Assert
    expect(compared).toStrictEqual({
      ...NOTHING,
      moved: 1,
      weaker: [{ was: { file: FILE, test: was }, now: { file: STRESS, test: now } }],
    });
  });
});

const [check, daily] = [kept("one", {}), kept("one", { runs: "daily+" })];

describe("two tests of one name", () => {
  it.each([
    { left: daily, gone: check },
    { left: check, gone: daily },
  ])("one taken out isn't read as the other made weaker: $left.runs is left", ({ left, gone }) => {
    // Arrange
    const was = [inFile(FILE, check, daily)];

    // Act
    const compared = compare(was, [inFile(FILE, left)]);

    // Assert
    expect(compared.gone).toStrictEqual([inFile(FILE, gone)]);
    expect(compared.weaker).toStrictEqual([]);
  });

  it("moved to two files are paired with their like, not by which file comes first", () => {
    // Arrange
    const was = [inFile(FILE, check, daily)];
    const now = [inFile(OTHER, daily), inFile(STRESS, check)];

    // Act
    const compared = compare(was, now);

    // Assert
    expect(compared).toStrictEqual({ ...NOTHING, moved: 2 });
  });
});

describe("tests of one name moved, none alike", () => {
  it("moved where more were than are now are paired by file, whatever each one's level", () => {
    // Arrange
    const was = [inFile(FIRST, check), inFile(SECOND, daily), inFile(THIRD, check)];
    const [later, last] = [kept("one", { runs: "by-hand" }), kept("one", { runs: "blocked" })];

    // Act
    const compared = compare(was, [inFile(FILE, later), inFile(OTHER, last)]);

    // Assert
    expect(compared.weaker.map(({ was: { file }, now }) => [file, now.file])).toStrictEqual([
      [FIRST, FILE],
      [SECOND, OTHER],
    ]);
    expect(compared.gone).toStrictEqual([inFile(THIRD, check)]);
  });

  it("moved with none alike are paired by file", () => {
    // Arrange
    const [first, second] = [kept("one", { runs: "by-hand" }), kept("one", { runs: "blocked" })];
    const was = [inFile(FILE, check, daily)];

    // Act
    const { moved, weaker } = compare(was, [inFile(STRESS, second), inFile(OTHER, first)]);

    // Assert
    expect(moved).toBe(2);
    expect(weaker.map(({ now }) => now.file).toSorted()).toStrictEqual([OTHER, STRESS].toSorted());
  });
});
