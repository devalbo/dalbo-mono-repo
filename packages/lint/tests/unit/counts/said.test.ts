import { describe, expect, it } from "vitest";
import { betweenSaid, trendSaid } from "#src/counts/said.ts";
import { countsBetween } from "#src/counts/trend.ts";
import { count, resultWith, SECOND } from "#tests/helpers/results.ts";

/** What moved, and what's said of it, beyond counts-trend.feature's rows (src/counts/). */

const THIRD = "3".repeat(40);

describe("what moved between two", () => {
  it("is each place's own, the most risen first, then the most fallen, and what's the same left out", () => {
    // Arrange
    const was = resultWith({
      counts: [
        count("a", "1", 1, true),
        count("a", "2", 5, true),
        count("a", "3", 9, true),
        count("b", "1", 2, true),
        count("c", "1", 1, true),
      ],
    });
    const now = resultWith({
      counts: [
        count("a", "1", 2, true),
        count("a", "2", 4, true),
        count("a", "3", 1, true),
        count("b", "1", 2, true),
        count("d", "1", 4, true),
      ],
    });

    // Act
    const moved = countsBetween(was, now);

    // Assert
    expect(
      moved.map(({ of, in: where, was: before, now: after }) => [of, where, before, after]),
    ).toStrictEqual([
      ["d", "1", 0, 4],
      ["a", "1", 1, 2],
      ["a", "3", 9, 1],
      ["a", "2", 5, 4],
      ["c", "1", 1, 0],
    ]);
  });
});

describe("what's said of two commits", () => {
  it("is said under its checker, and nothing moved only where nothing did in any", () => {
    // Arrange
    const naked = { checker: "naked-types" };
    const was = [
      resultWith({ measuredBy: ["oxlint 1"] }),
      resultWith({ ...naked, counts: [count("string", "a.ts", 1, true)] }),
    ];
    const now = [
      resultWith({}),
      resultWith({ ...naked, counts: [count("string", "a.ts", 2, true)] }),
    ];

    // Act
    const said = betweenSaid(was, now);

    // Assert
    expect(said).toStrictEqual([
      "lint-dailies:",
      "measured differently: oxlint 1, then nothing named",
      "naked-types:",
      "up 1: string in a.ts, 1 to 2",
    ]);
  });
});

describe("what's said where one fell, or none did", () => {
  it("is none where the last went, and names a checker that wasn't run at the second", () => {
    // Arrange
    const was = [
      resultWith({ counts: [count("a", "1", 2, true)] }),
      resultWith({ checker: "naked-types" }),
    ];

    // Act
    const said = betweenSaid(was, [resultWith({})]);

    // Assert
    expect(said).toStrictEqual([
      "lint-dailies:",
      "down 2: a in 1, 2 to none",
      "naked-types wasn't counted at the second, which isn't the same as 0",
    ]);
  });

  it("is that nothing moved, once, where nothing did", () => {
    // Arrange
    const both = [
      resultWith({ counts: [count("a", "1", 2, true)] }),
      resultWith({ checker: "naked-types" }),
    ];

    // Act
    const said = betweenSaid(both, both);

    // Assert
    expect(said).toStrictEqual(["nothing moved"]);
  });

  it("names a checker that was first run at the second, and doesn't say nothing moved", () => {
    // Act
    const said = betweenSaid([], [resultWith({})]);

    // Assert
    expect(said).toStrictEqual([
      "lint-dailies wasn't counted at the first, which isn't the same as 0",
    ]);
  });
});

describe("the trend", () => {
  it("says what's the same, what was counted once, none where a checker looked, and where a tool changed", () => {
    // Arrange, the last first
    const kept = [
      resultWith({
        commit: THIRD,
        countedAt: "2026-12-26T00:00:00Z",
        measuredBy: ["oxlint 2"],
        counts: [count("a", "1", 1, true), count("a", "2", 1, true)],
      }),
      resultWith({ checker: "naked-types", counts: [count("string", "1", 4, true)] }),
      resultWith({
        commit: SECOND,
        countedAt: "2026-12-25T00:00:00Z",
        measuredBy: ["oxlint 1"],
        counts: [count("a", "1", 2, true)],
      }),
      resultWith({ measuredBy: ["oxlint 1"], counts: [count("b", "1", 3, true)] }),
    ];

    // Act
    const said = trendSaid(kept);

    // Assert
    expect(said).toStrictEqual([
      "the same: naked-types string: 4, not counted, not counted",
      "the same: lint-dailies b: 3, none, none",
      "the same: lint-dailies a: none, 2, 2",
      `lint-dailies at ${THIRD}, measured differently: oxlint 1, then oxlint 2`,
    ]);
  });
});
