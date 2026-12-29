import { describe, expect, it } from "vitest";
import type { Json, Words } from "#tests/helpers/written.ts";
import { APPROVERS, approvedAt, type Files, heldOver } from "./heldScene.ts";

/** Who may approve a raise, and what's an approval (slice-047d, Design 3): as the commit compared with has it, never as the branch does. */

const LIST = "code-smells.approved.json";
const [AT, NOON] = ["2026-12-29T04:05:06.789Z", "2026-12-24T12:00:00.000Z"];
const smells = (approvedBy: Json | null, more?: Files): Files => ({
  [LIST]: {
    ...more,
    rows: [{ package: "packages/one", part: "src", smell: "let", most: 2, approvedBy }],
  },
});
const NOT_NAMED = `✗ ${LIST}: packages/one src: let: new, at 2: who approved it isn't named in main's ${APPROVERS}`;
const NOBODY = `  main's ${APPROVERS} names nobody, or isn't there: land it first`;
const CHANGED = `  ${APPROVERS} is changed here: who may approve is as main has it, till this lands`;
const byClanker = smells(approvedAt(AT, { approver: "cl-rv1" }));

describe("who may approve", () => {
  it("is not a clanker, though the list's own approvedBy names it", async () => {
    // Arrange
    const now = smells(approvedAt(AT, { approver: "cl-rv1" }), {
      approvedBy: [approvedAt(NOON, { approver: "cl-rv1" })],
    });

    // Act
    const { exit, lines } = await heldOver({ now });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(NOT_NAMED);
  });

  it("is not one that only the branch names, and the change is said", async () => {
    // Act
    const { exit, lines } = await heldOver({
      now: { ...byClanker, [APPROVERS]: { approvers: ["devalbo", "cl-rv1"] } },
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines.slice(0, 2)).toStrictEqual([NOT_NAMED, CHANGED]);
  });

  it("is one that main names, whatever the branch took out", async () => {
    // Act
    const { exit, lines } = await heldOver({
      now: { ...smells(approvedAt(AT)), [APPROVERS]: { approvers: [] } },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines).toContain(CHANGED);
  });
});

describe("where main names nobody who may", () => {
  it.each([
    ["has no such file", null],
    ["names nobody", { approvers: [] }],
  ])("is nobody where main %s", async (_what, approvers) => {
    // Act
    const { exit, lines } = await heldOver({
      was: { [APPROVERS]: approvers },
      now: smells(approvedAt(AT)),
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(NOT_NAMED);
    expect(lines).toContain(NOBODY);
  });

  it("is as main has it where the branch took the file away", async () => {
    // Act
    const { exit, lines } = await heldOver({
      now: { ...smells(approvedAt(AT)), [APPROVERS]: null },
    });

    // Assert
    expect(exit).toBe(0);
    expect(lines).toContain(CHANGED);
  });

  it("can't be read from a file that says it wrongly", async () => {
    // Act
    const { exit, lines } = await heldOver({ now: { [APPROVERS]: { approvers: "devalbo" } } });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain(`✗ LIST_UNREADABLE: ${APPROVERS}, as it is now: `);
  });
});

describe("an approval", () => {
  it("is a new one by its time, its words as another's", async () => {
    // Act
    const { exit } = await heldOver({ now: smells(approvedAt(AT)), had: [[LIST, NOON]] });

    // Assert
    expect(exit).toBe(0);
  });

  it("is an old one by its time, its words changed", async () => {
    // Act
    const { exit, lines } = await heldOver({
      now: smells(approvedAt(NOON, { words: "yes, go up" })),
      had: [[LIST, NOON]],
    });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("its approval has been in this list before");
  });

  it("may be of several rows, each let by", async () => {
    // Arrange
    const row = { package: "packages/one", part: "src", most: 1, approvedBy: approvedAt(AT) };
    const rows = [
      { ...row, smell: "let" },
      { ...row, smell: "as-const" },
    ];

    // Act
    const { exit, lines } = await heldOver({ now: { [LIST]: { rows } } });

    // Assert
    expect(exit).toBe(0);
    expect(lines.at(-1)).toContain("lists-held ✓: 2 raised, each approved, of ");
  });
});

const SENTENCE: Words = "devalbo, 2026-12-24: yes";

describe("what isn't an approval", () => {
  it.each([
    ["there's none", null],
    ["it's in a sentence, which is nobody's in particular", SENTENCE],
  ])("leaves the row with none where %s", async (_what, approvedBy) => {
    // Act
    const { exit, lines } = await heldOver({ now: smells(approvedBy) });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("it has no approval of its own");
  });

  it.each([
    ["one that's raised", {}],
    ["one that's as it was", smells(null)],
  ])("is a day with no time, and its list isn't read, on %s", async (_what, was) => {
    // Act
    const { exit, lines } = await heldOver({ was, now: smells(approvedAt("2026-12-24")) });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain(`✗ LIST_UNREADABLE: ${LIST}, as it is now: `);
    expect(lines[0]).toContain("approvedBy");
  });
});
