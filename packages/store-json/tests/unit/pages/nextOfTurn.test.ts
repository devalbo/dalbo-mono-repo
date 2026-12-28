import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { SHARED_LOCK, type TurnSeen } from "../../../src/pages/sharing.ts";
import { nextOfTurn } from "../../../src/pages/pagesShared.ts";
import { durationMsSchema, measureValueSchema } from "dalbo-facts";

/** slice-033b, Design 1: what a render's turn does next, each case of what it has seen. */

type Many = z.input<typeof measureValueSchema>;
type Left = readonly [inFolder: Many, inAll: Many];
type Lasted = z.input<typeof durationMsSchema> | null;

/** What a turn has seen, `emptyTurns` before it having written nothing. */
const seenAfter = (
  emptyTurns: 1 | 2 | 0,
  logs: "same" | "changed",
  [inFolder, left]: Left,
  writingFor: Lasted,
): TurnSeen => ({
  logsChanged: logs === "changed",
  leftInFolder: measureValueSchema.parse(inFolder),
  left: measureValueSchema.parse(left),
  writingFor: writingFor === null ? null : durationMsSchema.parse(writingFor),
  emptyTurns: measureValueSchema.parse(emptyTurns),
});
const seen = (logs: "same" | "changed", left: Left, writingFor: Lasted) =>
  seenAfter(0, logs, left, writingFor);

describe("what a render's turn does next", () => {
  it.each([
    ["the logs changed", seen("changed", [2, 5], null), "make them again"],
    [
      "the logs changed, a turn before it empty",
      seenAfter(1, "changed", [2, 5], null),
      "make them again",
    ],
    [
      "the logs changed, two before it empty",
      seenAfter(2, "changed", [2, 5], null),
      "make them held",
    ],
    ["the logs changed, and nothing left", seen("changed", [0, 0], null), "make them again"],
    ["nothing left", seen("same", [0, 0], 10), "done"],
    ["the folder done", seen("same", [0, 3], 10), "let go"],
    ["no page begun yet", seen("same", [2, 3], null), "write a page"],
    ["under the most it holds", seen("same", [2, 3], 199), "write a page"],
    ["the most it holds reached", seen("same", [2, 3], 200), "let go"],
    ["two empty turns, but the logs the same", seenAfter(2, "same", [2, 3], null), "write a page"],
  ])("sharing the lock, %s", (_what, at, next) => {
    // Act, Assert
    expect(nextOfTurn(at, SHARED_LOCK)).toBe(next);
  });

  it.each([
    [
      "pages left in the folder, however long it's been",
      seen("same", [2, 3], 9000),
      "write a page",
    ],
    ["none left in the folder, but more elsewhere", seen("same", [0, 3], 10), "write a page"],
    ["none left", seen("same", [0, 0], 10), "done"],
  ])("under a hold given, one go: %s", (_what, at, next) => {
    // Act, Assert
    expect(nextOfTurn(at, null)).toBe(next);
  });
});
