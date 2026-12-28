import { describe, expect, it } from "vitest";
import {
  lintJudged,
  lintListRaised,
  lintListToday,
  measuredLines,
} from "#src/codeSmells/lintRatchet/judged.ts";
import { find, listOf, measuredOf, nowWith, WORDS } from "./lintScene.ts";

/** What's measured otherwise than the list says, and the list brought to today (src/codeSmells/lintRatchet/judged.ts). */

const [PARAMS, CYCLE, AS_CONST] = ["eslint/max-params", "import/no-cycle", "flow/as-const"];
const MEASURED = measuredOf();
const looser = measuredOf(
  JSON.stringify({ designRules: { [PARAMS]: [{ max: 9 }], [CYCLE]: null } }),
);

describe("what's measured", () => {
  it("has no line where nothing is otherwise", () => {
    // Act
    const lines = measuredLines(MEASURED, measuredOf());

    // Assert
    expect(lines).toStrictEqual([]);
  });

  it("names a rule loosened, one that's gone, and one that's come", () => {
    // Arrange
    const now = measuredOf(
      JSON.stringify({
        designRules: { [PARAMS]: [{ max: 9 }], [CYCLE]: null, "vitest/new": null },
      }),
    );

    // Act
    const lines = measuredLines(MEASURED, now);

    // Assert
    expect(lines).toStrictEqual(
      [
        `✗ measured otherwise: design rule ${PARAMS}: [{"max":9}], and the list has [{"max":3}]`,
        `✗ measured otherwise: design rule ${AS_CONST}: not there, and the list has null`,
        "✗ measured otherwise: design rule vitest/new: null, and the list has not there",
      ].toSorted(),
    );
  });
});

describe("what's measured, and what else counts or leaves out", () => {
  it("names a rule newly named with a smell, and each folder left out or not since", () => {
    // Arrange
    const now = measuredOf(
      JSON.stringify({
        countedBySmell: { [AS_CONST]: "as-const", [CYCLE]: "let" },
        leftOut: ["packages/dalbo"],
      }),
    );

    // Act
    const lines = measuredLines(MEASURED, now);

    // Assert
    expect(lines).toStrictEqual([
      `✗ measured otherwise: rule counted by a smell ${CYCLE}: let, and the list has not there`,
      "✗ measured otherwise: packages/dalbo is left out, and the list doesn't have it",
      "✗ measured otherwise: archive is no longer left out, and the list has it",
    ]);
  });

  it("fails the check, though each count is its row's", () => {
    // Act
    const { exit } = lintJudged(
      [find(PARAMS, 1)],
      { measured: looser, errors: nowWith([CYCLE]).errors },
      listOf([[PARAMS, 1]]),
    );

    // Assert
    expect(exit).toBe(1);
  });
});

describe("lintListToday", () => {
  it("lowers a row, takes out one at none, and keeps who approved one", () => {
    // Arrange
    const list = listOf([
      [PARAMS, 3, "devalbo: yes"],
      [CYCLE, 1],
    ]);

    // Act
    const today = lintListToday([find(PARAMS, 1), find(AS_CONST, 2)], MEASURED, list);

    // Assert
    expect(today).toStrictEqual({
      lowered: listOf([[PARAMS, 1, "devalbo: yes"]]),
      wouldRise: [],
      measuredOtherwise: [],
    });
  });
});

describe("lintListToday, unasked", () => {
  it("changes nothing where a row would rise, or anything is measured otherwise, and names each", () => {
    // Act
    const rising = lintListToday(
      [find(PARAMS, 1), find(CYCLE, 2)],
      MEASURED,
      listOf([[PARAMS, 2]]),
    );
    const loosened = lintListToday([find(PARAMS, 1)], looser, listOf([[PARAMS, 2]]));

    // Assert
    expect(rising).toStrictEqual({
      lowered: null,
      wouldRise: listOf([[CYCLE, 1]]).rows,
      measuredOtherwise: [],
    });
    expect(loosened.lowered).toBeNull();
    expect(loosened.measuredOtherwise).toHaveLength(2);
  });

  it("makes no list by itself", () => {
    // Act
    const today = lintListToday([find(PARAMS, 1)], MEASURED, null);

    // Assert
    expect(today).toStrictEqual({
      lowered: null,
      wouldRise: listOf([[PARAMS, 1]]).rows,
      measuredOtherwise: [],
    });
  });
});

describe("lintListRaised", () => {
  it("puts the words on each row that rose, by rule in byte order, and on no other", () => {
    // Act
    const raised = lintListRaised(
      { sites: [find(CYCLE, 1), find(PARAMS, 2), find(PARAMS, 3)], measured: MEASURED },
      listOf([[PARAMS, 2, "devalbo: before"]]),
      listOf([]).approvedBy,
    );

    // Assert
    expect(raised).toStrictEqual(
      listOf([
        [PARAMS, 2, "devalbo: before"],
        [CYCLE, 1, WORDS],
      ]),
    );
  });

  it("puts the words after the list's own where what's measured changed, which has no row", () => {
    // Act
    const raised = lintListRaised(
      { sites: [find(PARAMS, 1)], measured: looser },
      listOf([[PARAMS, 1]]),
      listOf([]).approvedBy,
    );

    // Assert
    expect(raised.approvedBy).toBe(`${WORDS}; what's measured, changed since: ${WORDS}`);
    expect(raised.measured).toStrictEqual(looser);
    expect(raised.rows).toStrictEqual(listOf([[PARAMS, 1]]).rows);
  });

  it("makes a list approved by the words, with none on a row", () => {
    // Act
    const made = lintListRaised(
      { sites: [find(PARAMS, 1)], measured: MEASURED },
      null,
      listOf([]).approvedBy,
    );

    // Assert
    expect(made).toStrictEqual(listOf([[PARAMS, 1]]));
  });
});
