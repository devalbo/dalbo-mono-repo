import { describe, expect, it } from "vitest";
import type { Json, Words } from "#tests/helpers/written.ts";
import {
  APPROVERS,
  EMPTY,
  FAILED,
  type Files,
  heldOver,
  LEFT,
  NAMED,
  type Scene,
  OVER_ALL,
} from "./heldScene.ts";

/** What lists-held won't compare: a list that's gone, that nobody holds, or that can't be read (slice-047d, Validation 1 and 5). */

const MAY_BE_GONE = ["coverage-exclusions.approved.json", "config-conventions.approved.json"];
const SMELL = { package: "packages/one", part: "src", smell: "let", most: 1 };
const twice: Files = { "code-smells.approved.json": { rows: [SMELL, SMELL] } };

describe("lists-held, over lists as they were", () => {
  it("passes, naming how many lists it held and to what", async () => {
    // Act
    const report = await heldOver({});

    // Assert
    expect(report).toMatchObject({ exit: 0, counts: [] });
    expect(report.lines).toStrictEqual([
      `lists-held ✓: none raised, of 1 rows of ${String(NAMED.length)} lists, held to main at ccccccccc`,
    ]);
  });
});

describe("a list that isn't there", () => {
  it.each(NAMED.filter((list) => !MAY_BE_GONE.includes(list)))("refuses %s gone", async (list) => {
    // Act
    const { exit, lines } = await heldOver({ now: { [list]: null } });

    // Assert
    expect(exit).toBe(2);
    expect(lines).toStrictEqual([
      `✗ LIST_GONE: ${list} isn't at the root`,
      "lists-held ✗: not compared",
    ]);
  });

  it.each(MAY_BE_GONE)("passes with no %s, which a repo may be without", async (list) => {
    // Act
    const { exit } = await heldOver({ was: { [list]: null }, now: { [list]: null } });

    // Assert
    expect(exit).toBe(0);
  });
});

const REFUSED: readonly (readonly [what: Words, now: Files, line: Words])[] = [
  [
    "a tenth list at the root",
    { "more.approved.json": { rows: [] } },
    "✗ LIST_UNNAMED: more.approved.json is no list that's read here, so nobody holds it",
  ],
  [
    "two rows of one name",
    twice,
    "✗ TWO_OF_A_NAME: code-smells.approved.json has packages/one src: let, 2 times",
  ],
  [
    "a list that isn't JSON",
    { "limits.approved.json": "{" },
    "✗ LIST_UNREADABLE: limits.approved.json, as it is now: it isn't JSON",
  ],
];

const [LISTED, SHOWN] = [
  `--no-replace-objects ls-tree -z --name-only ${LEFT} --`,
  "limits.approved.json",
];
const CANT_SAY: readonly (readonly [what: Words, scene: Scene, line: Words])[] = [
  [
    "a list that main has in a form nobody reads",
    { was: { [SHOWN]: { rows: "none" } } },
    `✗ LIST_UNREADABLE: ${SHOWN}, at ${LEFT}: `,
  ],
  [
    "a list that main has as it was before slice-047d",
    { was: { [SHOWN]: { oversized: [] } } },
    `✗ LIST_UNREADABLE: ${SHOWN}, at ${LEFT}: `,
  ],
  [
    "what's beside the rows gone from a list",
    { now: { "lint-counts.approved.json": { rows: [] } } },
    "✗ LIST_UNREADABLE: lint-counts.approved.json, as it is now: ",
  ],
  [
    "git not showing a list as it was",
    { answers: { [`--no-replace-objects cat-file blob ${LEFT}:${SHOWN}`]: FAILED } },
    `✗ LIST_UNREADABLE: git couldn't show ${SHOWN} at ${LEFT}`,
  ],
  [
    "git not listing the files there were",
    { answers: { [[LISTED, ...NAMED, APPROVERS].join(" ")]: FAILED } },
    `✗ LIST_UNREADABLE: git couldn't list the files at ${LEFT}`,
  ],
];

describe("a list that can't be read, now or then", () => {
  it.each(CANT_SAY)("refuses %s", async (_what, scene, line) => {
    // Act
    const { exit, lines } = await heldOver(scene);

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain(line);
  });
});

describe("a list that can't be held", () => {
  it.each(REFUSED)("refuses %s", async (_what, now, line) => {
    // Act
    const { exit, lines } = await heldOver({ now });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toBe(line);
  });

  it("holds one in a folder below the root to nothing, since it's no list of the repo's", async () => {
    // Act
    const { exit } = await heldOver({ now: { "packages/one/more.approved.json": EMPTY } });

    // Assert
    expect(exit).toBe(0);
  });
});

const FIRST_ROWS: readonly (readonly [list: Words, held: Json])[] = [
  ["coverage-exclusions.approved.json", { rows: [{ package: "one", file: "src/a.ts" }] }],
  ["config-conventions.approved.json", { rows: [{ kind: "task", folder: ".", task: "unit" }] }],
];

describe("a list that main hadn't", () => {
  it("passes, saying there's nothing to hold it to", async () => {
    // Act
    const { exit, lines } = await heldOver({
      was: { "code-smells.approved.json": null },
      now: { "code-smells.approved.json": { approvedBy: OVER_ALL, rows: [SMELL] } },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toBe("  code-smells.approved.json is new, so there's nothing to hold it to");
  });

  it.each(FIRST_ROWS)("holds the first row of a new %s to an approval", async (list, held) => {
    // Act
    const { exit } = await heldOver({ was: { [list]: null }, now: { [list]: held } });

    // Assert
    expect(exit).toBe(1);
  });
});
