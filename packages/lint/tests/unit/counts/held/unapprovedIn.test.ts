import { describe, expect, it } from "vitest";
import type { Json, Words } from "#tests/helpers/written.ts";
import { APPROVERS, approvedAt, type Files, heldOver, LONG_BEFORE, OVER_ALL } from "./heldScene.ts";

/** Every row of every list is approved by somebody who may, whether it went up or not (slice-066, by devalbo's yes of 2026-12-29T20:24:32.585Z). */

const LIST = "code-smells.approved.json";
const SMELL = { package: "packages/one", part: "src", smell: "let", most: 2 };
const listed = (over: Json, own?: Json): Files => ({
  [LIST]: { approvedBy: over, rows: [own === undefined ? SMELL : { ...SMELL, approvedBy: own }] },
});
const byClanker = approvedAt(LONG_BEFORE, { approver: "cl-rv1" });
const NAME = `✗ ${LIST}: packages/one src: let`;
const NOBODY = `${NAME}: nobody has approved it, by itself or with the whole list`;
const NOT_NAMED = `${NAME}: who approved it isn't named in main's ${APPROVERS}`;

describe("a row that was there already", () => {
  it.each<readonly [what: Words, held: Files]>([
    ["over the whole list", listed(OVER_ALL)],
    ["of its own", listed([], approvedAt(LONG_BEFORE))],
    ["over the whole, its own by somebody who mayn't", listed(OVER_ALL, byClanker)],
    [
      "over the whole, beside one by somebody who mayn't",
      listed([byClanker, ...[OVER_ALL].flat()]),
    ],
  ])("passes with an approval %s", async (_what, held) => {
    // Act
    const { exit } = await heldOver({ was: held, now: held });

    // Assert
    expect(exit).toBe(0);
  });

  it.each<readonly [what: Words, held: Files, line: Words]>([
    ["with none", listed([]), NOBODY],
    ["with its own by somebody who mayn't", listed([], byClanker), NOT_NAMED],
    ["with the whole list's by somebody who mayn't", listed([byClanker]), NOBODY],
  ])("fails %s, though nothing rose", async (_what, held, line) => {
    // Act
    const { exit, lines, counts } = await heldOver({ was: held, now: held });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(line);
    expect(lines.at(-1)).toContain("lists-held ✗: 1 approved by nobody who may, of ");
    expect(counts).toStrictEqual([
      { of: "approved-by-nobody", in: LIST, many: 1, needsApproval: false },
    ]);
  });
});

describe("a list that main hadn't, with a row nobody approved", () => {
  it("fails, and says what to do", async () => {
    // Act
    const { exit, lines } = await heldOver({ was: { [LIST]: null }, now: listed([]) });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe(NOBODY);
    expect(lines.join("\n")).toContain("a row that nobody has approved comes out, or is approved");
  });
});

describe("a row that rose and that nobody approved", () => {
  it("is said once, as raised", async () => {
    // Act
    const { lines, counts } = await heldOver({ now: listed([]) });

    // Assert
    expect(lines.filter((line) => line.startsWith("✗"))).toHaveLength(1);
    expect(counts.map((count) => count.of)).toStrictEqual(["raised-with-no-approval"]);
  });

  it("doesn't hide another row of its list that nobody approved", async () => {
    // Arrange
    const other = { ...SMELL, smell: "class" };
    const was = { [LIST]: { approvedBy: [], rows: [other] } };
    const now = { [LIST]: { approvedBy: [], rows: [SMELL, other] } };

    // Act
    const { lines, counts } = await heldOver({ was, now });

    // Assert
    expect(lines.filter((line) => line.startsWith("✗"))).toStrictEqual([
      expect.stringContaining(`${NAME}: new, at 2: `),
      `✗ ${LIST}: packages/one src: class: nobody has approved it, by itself or with the whole list`,
    ]);
    expect(counts.map((count) => count.of)).toStrictEqual([
      "raised-with-no-approval",
      "approved-by-nobody",
    ]);
  });

  it("still needs one of its own where the whole list has one", async () => {
    // Act
    const { exit, lines } = await heldOver({ now: listed(OVER_ALL) });

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toContain("it has no approval of its own");
  });
});

describe("a list whose approvals can't be read", () => {
  it("isn't compared", async () => {
    // Act
    const { exit, lines } = await heldOver({ now: listed([{ approver: "devalbo" }]) });

    // Assert
    expect(exit).toBe(2);
    expect(lines[0]).toContain(`✗ LIST_UNREADABLE: ${LIST}, as it is now: `);
  });
});
