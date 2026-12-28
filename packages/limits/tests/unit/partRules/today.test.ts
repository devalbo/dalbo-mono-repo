import { describe, expect, it } from "vitest";
import { listToday } from "#src/partRules/today.ts";
import { A, B, JSON_STORE, listOf, passedOn, SQLITE, TABLE, untold, used } from "./asked.ts";

/** The list brought down by `--today` (slice-063, Design 4). */

describe("the list, brought to today", () => {
  it("has what's gone taken out, a package at a time, and what's still so left", () => {
    // Arrange
    const list = listOf({ [A]: [JSON_STORE, SQLITE], [B]: [JSON_STORE] });

    // Act
    const today = listToday([used(A, SQLITE, 1), used(A, SQLITE, 2)], TABLE, list);

    // Assert
    expect(today).toStrictEqual({
      list: listOf({ [A]: [SQLITE] }),
      lines: [
        "part-rules.approved.json: 1 uses, 3 before",
        `taken out: ${A}, dalbo-store-json`,
        `taken out: ${B}, dalbo-store-json`,
      ],
    });
  });

  it("never has one put in: a row moved and lost is said, beside what was taken out", () => {
    // Arrange
    const list = listOf({ [A]: [JSON_STORE] });

    // Act
    const today = listToday(
      [used(B, JSON_STORE, 1), passedOn(B, SQLITE, 2), untold(B, 3, "worked-out")],
      TABLE,
      list,
    );

    // Assert
    expect(today).toStrictEqual({
      list: listOf({}),
      lines: [
        "part-rules.approved.json: 0 uses, 1 before",
        `taken out: ${A}, dalbo-store-json`,
        `not listed: ${B}, dalbo-store-json`,
        `not listed: ${B}, dalbo-store-sqlite`,
      ],
    });
  });
});
