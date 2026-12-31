import { answers } from "dalbo-version-control/shared-test";
import { describe, expect, it } from "vitest";
import type { Words } from "#tests/helpers/written.ts";
import {
  type Answers,
  approvedAt,
  BROKE,
  fails,
  type Files,
  heldOver,
  LEFT,
  leftWhereMainIs,
  MAIN,
  ORIGIN,
  OVER_ALL,
} from "./heldScene.ts";

/** Which commit the lists are held to, and when that can't be said (slice-047d, Design 2). */

const smells = (most: 1 | 2, more?: Files): Files => ({
  "code-smells.approved.json": {
    approvedBy: OVER_ALL,
    rows: [{ package: "packages/one", part: "src", smell: "let", most, ...more }],
  },
});
const ON_MAIN: Answers = { at: () => answers(MAIN) };
const none = () => answers(null);

describe("the commit the lists are held to", () => {
  it("is where the branch left main, whatever main has lowered since", async () => {
    // Act
    const { exit, lines } = await heldOver({ was: smells(2), now: smells(2) });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toContain(`held to main at ${LEFT.slice(0, 9)}`);
  });
});

describe("the commit they're held to on main itself", () => {
  it("is origin/main's on main itself, where an approved raise that's landed still passes", async () => {
    // Act
    const { exit, lines } = await heldOver({
      was: smells(1),
      now: smells(2, { approvedBy: approvedAt("2026-12-29T04:05:06.789Z") }),
      answers: {
        ...ON_MAIN,
        sharedHeadOf: () => answers(ORIGIN),
        leftAt: leftWhereMainIs(ORIGIN),
      },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines.at(-1)).toContain("held to origin/main at ");
  });

  it("is main's own on main where there's no origin", async () => {
    // Act
    const { exit, lines } = await heldOver({ answers: { ...ON_MAIN, sharedHeadOf: none } });

    // Assert
    expect(exit).toBe(0);
    expect(lines.at(-1)).toContain("held to main at ");
  });
});

const CANT: readonly (readonly [what: Words, answers: Answers, line: Words])[] = [
  [
    "a clone without its whole history",
    { isWhole: () => answers(false) },
    "✗ HISTORY_CUT_SHORT: this clone hasn't its whole history: git fetch --unshallow",
  ],
  ["whether it's whole not told", { isWhole: fails }, `✗ HISTORY_CUT_SHORT: ${BROKE}`],
  ["no commit yet", { at: fails }, `✗ NO_COMMON_COMMIT: ${BROKE}`],
  ["no main", { headOf: none }, "✗ NO_MAIN: there's no branch main here to compare with"],
  ["main not told of", { headOf: fails }, `✗ NO_MAIN: ${BROKE}`],
  ["origin/main not told of on main", ON_MAIN, `✗ NO_MAIN: ${BROKE}`],
  ["where it left main not told", { leftAt: fails }, `✗ NO_COMMON_COMMIT: ${BROKE}`],
  [
    "nothing in common with main",
    { leftAt: none },
    "✗ NO_COMMON_COMMIT: this branch and main have no commit in common",
  ],
];

describe("where the commit can't be said", () => {
  it.each(CANT)("refuses %s, and never passes", async (_what, given, line) => {
    // Act
    const { exit, lines } = await heldOver({ answers: given });

    // Assert
    expect(exit).toBe(2);
    expect(lines).toStrictEqual([line, "lists-held ✗: not compared"]);
  });

  it("takes an approval that couldn't be looked for as one the list has had", async () => {
    // Arrange
    const at = "2026-12-29T04:05:06.789Z";

    // Act
    const { exit } = await heldOver({
      was: smells(1),
      now: smells(2, { approvedBy: approvedAt(at) }),
      answers: { everHeld: fails },
    });

    // Assert
    expect(exit).toBe(1);
  });

  it("lets a fault of our own through, as no answer of version control's", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");

    // Act
    const found = heldOver({ answers: { at: () => Promise.reject(ours) } });

    // Assert
    await expect(found).rejects.toBe(ours);
  });
});
