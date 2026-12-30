import { describe, expect, it } from "vitest";
import type { Json, Words } from "#tests/helpers/written.ts";
import { approvedAt, heldOver, OVER_ALL } from "./heldScene.ts";

/** Each approved list, a row of it raised (slice-047d, Validation 1): let by with an approval of its own alone. */

const [OLD, NEW] = ["2026-12-20T12:00:00.000Z", "2026-12-29T04:05:06.789Z"];
type Row = (approvedBy: Json | null, most: 1 | 2) => Json;
const withRow =
  (row: Row): Row =>
  (...given) => ({ approvedBy: [], rows: [row(...given)] });
const [PACKAGE, FILE] = ["packages/one", "packages/one/src/a.ts"];

/** Each whose rows have a place for an approval, with one row. */
const LISTS: readonly (readonly [list: Words, name: Words, held: Row])[] = [
  [
    "naked-types.approved.json",
    FILE,
    withRow((approvedBy, most) => ({ file: FILE, most, approvedBy })),
  ],
  [
    "subject-uses.approved.json",
    "ground uses stores",
    withRow((approvedBy, most) => ({ subject: "ground", uses: "stores", most, approvedBy })),
  ],
  [
    "code-smells.approved.json",
    "packages/one src: let",
    withRow((approvedBy, most) => ({
      package: PACKAGE,
      part: "src",
      smell: "let",
      most,
      approvedBy,
    })),
  ],
  [
    "lint-counts.approved.json",
    "packages/one src: curly",
    (approvedBy, most) => ({
      approvedBy: OVER_ALL,
      measured: { leftOut: [] },
      rows: [{ package: PACKAGE, part: "src", rule: "curly", most, approvedBy }],
    }),
  ],
  [
    "folder-sizes.approved.json",
    PACKAGE,
    withRow((approvedBy, most) => ({
      folder: PACKAGE,
      most,
      approvedBy,
    })),
  ],
  [
    "limits.approved.json",
    "one's fileLines",
    withRow((approvedBy, most) => ({
      package: "one",
      limit: "fileLines",
      most,
      approvedBy,
    })),
  ],
  [
    "switched-off-checks.approved.json",
    `${FILE}: lint curly`,
    withRow((approvedBy, most) => ({
      file: FILE,
      kind: "lint",
      rule: "curly",
      most,
      approvedBy,
    })),
  ],
];
/** Those with no count: a new row lets a thing by. */
const THINGS: readonly (readonly [list: Words, name: Words, held: Row])[] = [
  [
    "coverage-exclusions.approved.json",
    "one's src/a.ts",
    withRow((approvedBy) => ({ package: "one", file: "src/a.ts", approvedBy })),
  ],
  [
    "config-conventions.approved.json",
    `${PACKAGE}: task/unit`,
    withRow((approvedBy) => ({ kind: "task", folder: PACKAGE, task: "unit", approvedBy })),
  ],
];
const EVERY = [...LISTS, ...THINGS];

describe("a row that's higher", () => {
  it.each(LISTS)("in %s is refused with no approval", async (list, name, held) => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [list]: held(null, 1) },
      now: { [list]: held(null, 2) },
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(`✗ ${list}: ${name}: 1 -> 2: it has no approval of its own`);
  });

  it.each(LISTS)("in %s is let by with one of its own, and said", async (list, name, held) => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [list]: held(approvedAt(OLD), 1) },
      now: { [list]: held(approvedAt(NEW), 2) },
      had: [[list, OLD]],
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toBe(
      `  ${list}: ${name}: 1 -> 2, approved by devalbo, ${NEW}, asked "may this go up?": "yes"`,
    );
  });
});

describe("a row that's new", () => {
  it.each(EVERY)("in %s is refused with no approval", async (list, name, held) => {
    // Act
    const { exit, lines } = await heldOver({ now: { [list]: held(null, 1) } });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain(`✗ ${list}: ${name}: new`);
  });

  it.each(EVERY)("in %s is refused with one the list has had", async (list, name, held) => {
    // Act
    const { exit, lines } = await heldOver({
      now: { [list]: held(approvedAt(OLD), 1) },
      had: [[list, OLD]],
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain(`✗ ${list}: ${name}: new`);
    expect(lines[0]).toContain("its approval has been in this list before");
  });
});
