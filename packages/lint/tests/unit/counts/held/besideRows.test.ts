import { describe, expect, it } from "vitest";
import type { Json, Words } from "#tests/helpers/written.ts";
import { approvedAt, type Files, heldOver } from "./heldScene.ts";

/** What lets things by beside a list's rows, and the lists with a form of their own (slice-047d, Design 1 and 3). */

const AT = "2026-12-29T04:05:06.789Z";
const [SMELLS, LINT] = ["code-smells.approved.json", "lint-counts.approved.json"];
const NAKED = "naked-types.approved.json";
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

const forGood = (approvedBy: Json | null): Json => ({
  rows: [{ file: "a.ts", most: 1 }],
  forGood: [{ file: "a.ts", why: "it makes the brands", approvedBy }],
});
describe("a file with plain types for good", () => {
  const WAS = { [NAKED]: { rows: [{ file: "a.ts", most: 1 }], forGood: [] } };
  it("is refused with no approval", async () => {
    // Act
    const { exit, lines } = await heldOver({ was: WAS, now: { [NAKED]: forGood(null) } });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("forGood: a.ts: new: it has no approval of its own");
  });

  it("is let by with one of its own", async () => {
    // Act
    const { exit } = await heldOver({ was: WAS, now: { [NAKED]: forGood(approvedAt(AT)) } });

    // Assert
    expect(exit).toBe(0);
  });
});

describe("a list main has in its old form", () => {
  const WAS = { [NAKED]: { approval: "devalbo: yes", files: { "a.ts": 2 }, forGood: {} } };
  const now = (most: 2 | 3): Files => ({
    [NAKED]: { rows: [{ file: "a.ts", most }], forGood: [] },
  });
  it("is held to what it said, the same counts passing and one more refused", async () => {
    // Act
    const same = await heldOver({ was: WAS, now: now(2) });
    const more = await heldOver({ was: WAS, now: now(3) });

    // Assert
    expect([same.exit, more.exit]).toStrictEqual([0, 1]);
    expect(more.lines[0]).toContain("a.ts: 2 -> 3: it has no approval of its own");
  });
});

const SECRETS = "secrets-scan-allowed.approved.json";
const EARLIER = "2026-12-20T10:11:12.131Z";
const DAY = 'devalbo, 2026-12-20: "yes, those"';
const secret = (sha256: Words, approved: Words) => ({ file: "notes.md", sha256, approved });
/** The list with one more row, approved by these words, beside one from before a time was asked for. */
const oneMore = (approved: Words) => ({
  was: { [SECRETS]: [secret("one", DAY)] },
  now: { [SECRETS]: [secret("one", DAY), secret("two", approved)] },
});
const NO_TIME: readonly (readonly [what: Words, approved: Words])[] = [
  ["a day alone", 'devalbo, 2026-12-29: "yes"'],
  ["an old approval with a note after it", `${DAY}; moved, ${AT}`],
  ["a time with no milliseconds", 'devalbo, 2026-12-29T04:05:06Z: "yes"'],
  ["a time that runs on into more", `devalbo, ${AT}ulu: "yes"`],
  ["nobody named", `${AT}: "yes"`],
];

describe("a new row of the secrets scan's list", () => {
  it.each(NO_TIME)("is refused with %s, and shown the form", async (_what, approved) => {
    // Act
    const { exit, lines } = await heldOver(oneMore(approved));

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("notes.md two: new: its approval has to begin with who and when");
  });

  it("is refused with an old approval's time in a new sentence", async () => {
    // Act
    const { exit, lines } = await heldOver({
      ...oneMore(`devalbo, ${EARLIER}: "yes, this too"`),
      had: [[SECRETS, EARLIER]],
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("notes.md two: new: its approval has been in this list before");
  });

  it("is refused where whoever approved it isn't named in main", async () => {
    // Act
    const { exit, lines } = await heldOver(oneMore(`cl-rv1, ${AT}: "yes"`));

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("who approved it isn't named in main's dalbo/approvers.json");
  });
});

describe("a new row of the secrets scan's list, approved at a time of its own", () => {
  it.each([`devalbo, ${AT}: "yes"`, `devalbo, ${AT}, asked of that file: "yes"`, `devalbo, ${AT}`])(
    "is let by, and said: %s",
    async (approved) => {
      // Act
      const { exit, lines } = await heldOver(oneMore(approved));

      // Assert
      expect(exit).toBe(0);
      expect(lines[0]).toContain(`notes.md two: new, approved by ${approved}`);
    },
  );

  it("may be one of two with the same plain yes of one day, each at its own time", async () => {
    // Arrange
    const now = [
      secret("two", `devalbo, ${AT}: "yes"`),
      secret("three", 'devalbo, 2026-12-29T04:06:07.890Z: "yes"'),
    ];

    // Act
    const { exit } = await heldOver({ was: { [SECRETS]: [] }, now: { [SECRETS]: now } });

    // Assert
    expect(exit).toBe(0);
  });
});
