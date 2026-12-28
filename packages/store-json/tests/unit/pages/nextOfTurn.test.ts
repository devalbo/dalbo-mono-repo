import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { SHARED_LOCK, type TurnSeen } from "../../../src/pages/sharing.ts";
import { nextOfTurn } from "#src/pages/nextOfTurn.ts";
import { durationMsSchema, measureValueSchema } from "dalbo-facts";

/** slice-033b, Design 1: what a render's turn does next, each case of what it has seen. */

type Counted = z.input<typeof measureValueSchema>;

const seen = (
  logs: "same" | "changed",
  [inFolder, left]: readonly [Counted, Counted],
  writingFor: z.input<typeof durationMsSchema> | null,
  emptyTurns = 0,
): TurnSeen => ({
  logsChanged: logs === "changed",
  leftInFolder: measureValueSchema.parse(inFolder),
  left: measureValueSchema.parse(left),
  writingFor: writingFor === null ? null : durationMsSchema.parse(writingFor),
  emptyTurns: measureValueSchema.parse(emptyTurns),
});

describe("what a render's turn does next", () => {
  it.each([
    ["the logs changed", seen("changed", [2, 5], null), "make them again"],
    [
      "the logs changed, a turn before it empty",
      seen("changed", [2, 5], null, 1),
      "make them again",
    ],
    ["the logs changed, two before it empty", seen("changed", [2, 5], null, 2), "make them held"],
    ["the logs changed, and nothing left", seen("changed", [0, 0], null), "make them again"],
    ["nothing left", seen("same", [0, 0], 10), "done"],
    ["the folder done", seen("same", [0, 3], 10), "let go"],
    ["no page begun yet", seen("same", [2, 3], null), "write a page"],
    ["under the most it holds", seen("same", [2, 3], 199), "write a page"],
    ["the most it holds reached", seen("same", [2, 3], 200), "let go"],
    ["two empty turns, but the logs the same", seen("same", [2, 3], null, 2), "write a page"],
  ])("sharing the lock, %s", (_what, at, next) => {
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
    expect(nextOfTurn(at, null)).toBe(next);
  });
});
