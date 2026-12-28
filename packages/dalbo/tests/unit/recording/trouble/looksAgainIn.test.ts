import { shownWords } from "dalbo-brands";
import { durationMsSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { looksAgainIn } from "#src/recording/trouble/looksAgainIn.ts";
import { type Longest, longestSchema } from "#src/recording/trouble/trouble.contract.ts";

/** When a command's own timer next looks (slice-033d, Design 7). */

const LONGEST: Longest = longestSchema.parse({
  is: "ms",
  ownMs: 15_000,
  holdMs: 2000,
  why: shownWords("the slowest kept is 14.7 s"),
});
const NONE: Longest = longestSchema.parse({
  is: "none",
  holdMs: 2000,
  why: shownWords("it runs till it's stopped"),
});

describe("a command's timer (slice-033d)", () => {
  it.each([
    ["at its start, all of its time", 0, 15_000],
    ["9 s of it waited, so none of that counted, what's left of its own", 1000, 14_000],
    ["with 1 ms left", 14_999, 1],
    ["past it", 15_001, null],
  ])("looks again, %s", (_when, ownMs, looksIn) => {
    // Act
    const next = looksAgainIn(LONGEST, durationMsSchema.parse(ownMs));

    // Assert
    expect(next).toBe(looksIn);
  });

  it("never looks where a command has no longest time", () => {
    // Act
    const next = looksAgainIn(NONE, durationMsSchema.parse(0));

    // Assert
    expect(next).toBeNull();
  });
});
