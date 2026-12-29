import { describe, expect, it } from "vitest";
import type { Json, Words } from "#tests/helpers/written.ts";
import { approvedAt, type Files, heldOver } from "./heldScene.ts";

/** What lets things by beside a list's rows, and the lists with a form of their own (slice-047d, Design 1 and 3). */

const AT = "2026-12-29T04:05:06.789Z";
const [SMELLS, LINT] = ["code-smells.approved.json", "lint-counts.approved.json"];
const [NAKED, PARTS] = ["naked-types.approved.json", "part-rules.approved.json"];
const measured = (more: Files, by: Json | null): Json => ({
  measured: { leftOut: [], ...more },
  measuredApprovedBy: by,
  rows: [],
});
/** The lint's list, a rule's finds put off by these options. */
const later = (letBy: Json): Files => ({
  [LINT]: measured({ forLater: [{ rule: "curly", letBy }] }, null),
});
type Beside = readonly [what: Words, list: Words, held: (by: Json | null) => Json];
const BESIDE: readonly Beside[] = [
  [
    "a smell put off for later",
    SMELLS,
    (approvedBy) => ({ rows: [], forLater: [{ smell: "let", approvedBy }] }),
  ],
  [
    "a lint rule put off for later",
    LINT,
    (approvedBy) => measured({ forLater: [{ rule: "curly", approvedBy }] }, null),
  ],
  ["how the lint is measured", LINT, (by) => measured({ leftOut: ["packages/one"] }, by)],
];

describe("what's beside the rows", () => {
  it.each(BESIDE)("refuses %s with no approval", async (_what, list, held) => {
    // Act
    const { exit, lines } = await heldOver({ now: { [list]: held(null) } });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("it has no approval of its own");
  });

  it.each(BESIDE)("lets %s by with one, and says it", async (_what, list, held) => {
    // Act
    const { exit, lines } = await heldOver({ now: { [list]: held(approvedAt(AT)) } });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toContain(`approved by devalbo, ${AT}`);
  });

  it("holds a rule already put off to the options that let its finds by", async () => {
    // Arrange
    const was = later({ most: 1 });

    // Act
    const { exit } = await heldOver({ was, now: later({ most: 2 }) });

    // Assert
    expect(exit).toBe(1);
  });

  it("takes the same settings in another order as no change", async () => {
    // Act
    const { exit } = await heldOver({
      was: { [LINT]: measured({ rules: { curly: 1, eqeqeq: 2 } }, null) },
      now: { [LINT]: measured({ rules: { eqeqeq: 2, curly: 1 } }, null) },
    });

    // Assert
    expect(exit).toBe(0);
  });
});

const NO_PLACE: readonly (readonly [what: Words, list: Words, was: Json, now: Json])[] = [
  ["a file's count", NAKED, { files: { "a.ts": 1 } }, { files: { "a.ts": 2 } }],
  ["a file kept for good", NAKED, { files: {} }, { files: {}, forGood: { "a.ts": "why" } }],
  ["a part's new use", PARTS, { files: {} }, { files: { "a.ts": ["dalbo-store-json"] } }],
];

describe("a list whose rows have no place for an approval yet", () => {
  it.each(NO_PLACE)("refuses %s, whatever it says", async (_what, list, was, now) => {
    // Act
    const { exit, lines } = await heldOver({ was: { [list]: was }, now: { [list]: now } });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("it has no approval of its own");
  });
});

const SECRETS = "secrets-scan-allowed.approved.json";
const OLD = 'devalbo, 2026-12-20: "yes, those"';
const secret = (sha256: Words, approved: Words) => ({ file: "notes.md", sha256, approved });

describe("the secrets scan's list", () => {
  it("refuses one more secret in a file that has some, by an old text with a quotation in it", async () => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [SECRETS]: [secret("one", OLD)] },
      now: { [SECRETS]: [secret("one", OLD), secret("two", OLD)] },
      had: [[SECRETS, String.raw`devalbo, 2026-12-20: \"yes, those\"`]],
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("notes.md two: new: its approval has been in this list before");
  });

  it("lets one by with a text of its own, and says it", async () => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [SECRETS]: [secret("one", OLD)] },
      now: { [SECRETS]: [secret("one", OLD), secret("two", "devalbo, 2026-12-29: yes")] },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toContain("notes.md two: new, approved by devalbo, 2026-12-29: yes");
  });
});
