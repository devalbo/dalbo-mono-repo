import { describe, expect, it } from "vitest";
import type { Words } from "#tests/helpers/written.ts";
import {
  type Answers,
  approvedAt,
  FAILED,
  type Files,
  heldOver,
  LEFT,
  looked,
  MAIN,
  MERGING,
  NONE,
  ORIGIN,
  printed,
  ref,
  SHALLOW,
  OVER_ALL,
} from "./heldScene.ts";

/** Which commit the lists are held to, and when that can't be said (slice-047d, Design 2). */

const [MAIN_REF, ORIGIN_REF] = [ref("refs/heads/main"), ref("refs/remotes/origin/main")];
const smells = (most: 1 | 2, more?: Files): Files => ({
  "code-smells.approved.json": {
    approvedBy: OVER_ALL,
    rows: [{ package: "packages/one", part: "src", smell: "let", most, ...more }],
  },
});
const ON_MAIN: Answers = { [ref("HEAD")]: printed(`${MAIN}\n`) };

describe("the commit the lists are held to", () => {
  it("is where the branch left main, whatever main has lowered since", async () => {
    // Act
    const { exit, lines } = await heldOver({ was: smells(2), now: smells(2) });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toContain(`held to main at ${LEFT.slice(0, 9)}`);
  });

  it("is asked with main first and what's being merged last, in a merge not committed yet", async () => {
    // Act
    const { exit } = await heldOver({
      was: smells(1),
      now: smells(2),
      answers: {
        [ref("MERGE_HEAD")]: printed(`${MERGING}\n`),
        [`merge-base ${MAIN} HEAD`]: FAILED,
        [`merge-base ${MAIN} HEAD ${MERGING}`]: printed(`${LEFT}\n`),
      },
    });

    // Assert
    expect(exit).toBe(1);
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
        [ORIGIN_REF]: printed(`${ORIGIN}\n`),
        [`merge-base ${ORIGIN} HEAD`]: printed(`${LEFT}\n`),
      },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines.at(-1)).toContain("held to origin/main at ");
  });

  it("is main's own on main where there's no origin", async () => {
    // Act
    const { exit, lines } = await heldOver({ answers: { ...ON_MAIN, [ORIGIN_REF]: NONE } });

    // Assert
    expect(exit).toBe(0);
    expect(lines.at(-1)).toContain("held to main at ");
  });
});

const CANT: readonly (readonly [what: Words, answers: Answers, line: Words])[] = [
  [
    "a clone without its whole history",
    { [SHALLOW]: printed("true\n") },
    "✗ HISTORY_CUT_SHORT: this clone hasn't its whole history: git fetch --unshallow",
  ],
  [
    "git not saying whether it's whole",
    { [SHALLOW]: FAILED },
    "✗ HISTORY_CUT_SHORT: fatal: git broke",
  ],
  ["no commit yet", { [ref("HEAD")]: NONE }, "✗ NO_COMMON_COMMIT: HEAD has no commit"],
  ["no main", { [MAIN_REF]: NONE }, "✗ NO_MAIN: there's no branch main here to compare with"],
  ["main not told of", { [MAIN_REF]: FAILED }, "✗ NO_MAIN: fatal: git broke"],
  [
    "origin/main not told of on main",
    { ...ON_MAIN, [ORIGIN_REF]: FAILED },
    "✗ NO_MAIN: fatal: git broke",
  ],
  [
    "a merge git can't tell of",
    { [ref("MERGE_HEAD")]: FAILED },
    "✗ NO_COMMON_COMMIT: fatal: git broke",
  ],
  [
    "nothing in common with main",
    { [`merge-base ${MAIN} HEAD`]: NONE },
    "✗ NO_COMMON_COMMIT: this branch and main have no commit in common",
  ],
];

describe("where the commit can't be said", () => {
  it.each(CANT)("refuses %s, and never passes", async (_what, answers, line) => {
    // Act
    const { exit, lines } = await heldOver({ answers });

    // Assert
    expect(exit).toBe(2);
    expect(lines).toStrictEqual([line, "lists-held ✗: not compared"]);
  });

  it("takes an approval git couldn't look for as one the list has had", async () => {
    // Arrange
    const at = "2026-12-29T04:05:06.789Z";
    const list = "code-smells.approved.json";

    // Act
    const { exit } = await heldOver({
      was: smells(1),
      now: smells(2, { approvedBy: approvedAt(at) }),
      answers: { [looked(list, at)]: FAILED },
    });

    // Assert
    expect(exit).toBe(1);
  });
});
