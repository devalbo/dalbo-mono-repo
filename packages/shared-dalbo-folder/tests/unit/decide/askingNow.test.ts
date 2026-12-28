import { describe, expect, it } from "vitest";
import {
  type AsksNow,
  asksNowSchema,
  type WaitedSoFar,
  waitedSoFarSchema,
} from "#src/decide/askingNow.contract.ts";
import { askingNow } from "#src/decide/askingNow.ts";

/** What a suite asks for as it waits (slice-031h4): at each moment it changes, and the millisecond before. */

type Wants = Parameters<typeof askingNow>[0];
/** The whole scenarios on this computer: 13 wanted, 4 at the least, and 18 minutes' patience. */
const LONG: Wants = { most: 13, least: 4, typed: 0 };
const PATIENCE: WaitedSoFar["patienceMs"] = 1_096_200;

describe("a long suite that waits", () => {
  it.each<readonly [WaitedSoFar["waitedMs"], AsksNow["need"]]>([
    [0, 9],
    [179_999, 9],
    [180_000, 7],
    [1_096_199, 7],
    [1_096_200, 4],
  ])("after %i ms needs %i, and takes 9 at the most", (waitedMs, need) => {
    // Arrange
    const waited = { waitedMs, patienceMs: PATIENCE };

    // Act
    const asks = askingNow(LONG, waitedSoFarSchema.parse(waited), 9);

    // Assert
    expect(asksNowSchema.parse(asks)).toStrictEqual({ most: 9, need });
  });

  it.each<readonly [WaitedSoFar["waitedMs"], AsksNow["need"]]>([
    [59_999, 9],
    [60_000, 4],
    [180_000, 4],
  ])("with a minute's patience, after %i ms needs %i, and never half", (waitedMs, need) => {
    // Arrange
    const waited = { waitedMs, patienceMs: 60_000 };

    // Act
    const asks = askingNow(LONG, waited, 9);

    // Assert
    expect(asks).toStrictEqual({ most: 9, need });
  });
});

const atOnce = { waitedMs: 0, patienceMs: PATIENCE };
const atHalf = { waitedMs: 180_000, patienceMs: PATIENCE };
const atLast = { waitedMs: PATIENCE, patienceMs: PATIENCE };
const unwaiting = { waitedMs: 0, patienceMs: 0 };
const typed: Wants = { most: 6, least: 6, typed: 1 };

describe("what a suite needs", () => {
  it.each([
    { what: "its least, with no patience", wants: LONG, waited: unwaiting, need: 4 },
    { what: "its least, over half", wants: { ...LONG, least: 8 }, waited: atHalf, need: 8 },
    { what: "half, rounded up", wants: { ...LONG, most: 9 }, waited: atHalf, need: 5 },
    { what: "the most, under half", wants: { ...LONG, most: 30 }, waited: atHalf, need: 9 },
    { what: "a typed number, at once", wants: typed, waited: unwaiting, need: 6 },
    { what: "a typed number, at the last", wants: typed, waited: atLast, need: 6 },
  ])("is $what", ({ wants, waited, need }) => {
    // Act
    const asks = askingNow(wants, waited, 9);

    // Assert
    expect(asks.need).toBe(need);
  });
});

describe("the most a suite takes", () => {
  it.each([
    { what: "one, where that's the most", wants: LONG, waited: atOnce, by: 1, all: 1 },
    { what: "the most, under its least", wants: LONG, waited: atLast, by: 3, all: 3 },
    { what: "all it wants", wants: { ...LONG, most: 5 }, waited: atOnce, by: 13, all: 5 },
  ])("is $what, and it needs no more", ({ wants, waited, by, all }) => {
    // Act
    const asks = askingNow(wants, waited, by);

    // Assert
    expect(asks).toStrictEqual({ most: all, need: all });
  });
});
