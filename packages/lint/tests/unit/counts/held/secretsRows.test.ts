import { describe, expect, it } from "vitest";
import type { Words } from "#tests/helpers/written.ts";
import { heldOver } from "./heldScene.ts";

/** The secrets scan's list, whose rows say who and when at the start of one text (slice-047d, Design 8). */

const SECRETS = "secrets-scan-allowed.approved.json";
const OLD = 'devalbo, 2026-12-20T12:00:00.000Z: "yes, those"';
const NO_TIME = 'devalbo, 2026-12-20: "yes, those"';
const [THEN, AT, LATER] = [
  "2026-12-28T10:11:12.131Z",
  "2026-12-29T04:36:55.685Z",
  "2026-12-29T04:37:44.916Z",
];
const secret = (sha256: Words, approved: Words) => ({ file: "notes.md", sha256, approved });

/** A list with one row, and one more now, the same file's. */
const withOneMore = (approved: Words, had?: Parameters<typeof heldOver>[0]["had"]) =>
  heldOver({
    was: { [SECRETS]: [secret("one", OLD)] },
    now: { [SECRETS]: [secret("one", OLD), secret("two", approved)] },
    ...(had === undefined ? {} : { had }),
  });

describe("one more secret in a file that has some, let by", () => {
  it.each([
    ["with a plain yes", `devalbo, ${AT}: "yes"`],
    ["with what was asked after the time", `devalbo, ${AT}, asked whether it may stay: "yes"`],
  ])("is let by %s, and said", async (_what, approved) => {
    // Act
    const { exit, lines } = await withOneMore(approved);

    // Assert
    expect(exit).toBe(0);
    expect(lines[0]).toContain(`notes.md two: new, approved by ${approved}`);
  });

  it("is let by beside another by a second plain yes of the same day", async () => {
    // Arrange
    const now = [secret("one", `devalbo, ${AT}: "yes"`), secret("two", `devalbo, ${LATER}: "yes"`)];

    // Act
    const { exit, lines } = await heldOver({ now: { [SECRETS]: now } });

    // Assert
    expect(exit).toBe(0);
    expect(lines.at(-1)).toContain("lists-held ✓: 2 raised, each approved, of ");
  });
});

describe("one more secret with no time at the start of its text", () => {
  it.each([
    ["an old row's", NO_TIME],
    ["an old row's, a note after it", `${NO_TIME}, and this one is as those were`],
    ["a new one with a day alone", 'devalbo, 2026-12-29: "yes"'],
    ["one whose time comes later on", `devalbo: "yes", at ${AT}`],
    ["one that begins with the time", `${AT}, devalbo: "yes"`],
    ["one with a time that there isn't", 'devalbo, 2026-13-41T04:36:55.685Z: "yes"'],
    ["one whose time has no milliseconds", 'devalbo, 2026-12-29T04:36:55Z: "yes"'],
    ["one whose time runs on into more", `devalbo, ${AT}ulu: "yes"`],
    ["one with no comma after who", `devalbo ${AT}: "yes"`],
    ["one that begins with other words", `as devalbo, ${AT}: "yes"`],
  ])("is refused, and shown how it's written: %s", async (_what, approved) => {
    // Act
    const { exit, lines } = await withOneMore(approved);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("notes.md two: new: ");
    expect(lines.join("\n")).toMatch(/devalbo, \d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z: /u);
  });
});

describe("one more secret whose text has who and when", () => {
  it("is refused where the list has had its time, in whatever sentence", async () => {
    // Act
    const { exit, lines } = await withOneMore(`devalbo, ${THEN}, of this one too: "yes"`, [
      [SECRETS, THEN],
    ]);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("notes.md two: new: its approval has been in this list before");
  });

  it("is refused where who isn't one that main names", async () => {
    // Act
    const { exit, lines } = await withOneMore(`cl-rv1, ${AT}: "yes"`);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("notes.md two: new: who approved it isn't named in main's");
  });
});

describe("a secrets list no longer than it was", () => {
  it.each([
    ["passes, its old rows at noon of their day", OLD, 0],
    ["fails where a row has a day alone, though nothing rose", NO_TIME, 1],
  ])("%s", async (_what, approved, exit) => {
    // Arrange
    const rows = [secret("one", OLD), secret("two", approved)];

    // Act
    const found = await heldOver({ was: { [SECRETS]: rows }, now: { [SECRETS]: rows } });

    // Assert
    expect(found.exit).toBe(exit);
  });
});
