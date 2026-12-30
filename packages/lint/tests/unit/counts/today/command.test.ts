import { shownWords } from "dalbo-brands";
import { passing } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { listFileSchema } from "#src/counts/held/listsHeld.contract.ts";
import type { Ran } from "#src/counts/keepCommand.ts";
import { TODAY_USAGE } from "#src/counts/today/asked.ts";
import { jsonText } from "#src/counts/today/brought.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";
import type { Words } from "#tests/helpers/written.ts";
import { NAKED, nakedOf, NOTHING, printed, RAN, repoWith, SIZED, SIZES } from "./todayScene.ts";

/** `pnpm lists:today`, by what its checks printed (src/counts/today/command.ts; slice-047d, Design 7). */

const RAISE = ["--raise", "naked-types"];
const { approver, at, asked, words } = APPROVAL;
const BY = ["--approver", approver, "--at", at, "--asked", asked, "--words", words];

describe("lists:today", () => {
  it("lowers what's come down, writes no other, and says what moved in a line", async () => {
    // Arrange
    const { answer, written } = repoWith({ files: { [NAKED]: nakedOf(3), [SIZES]: SIZED } });

    // Act
    const said = await answer();

    // Assert
    expect(said).toStrictEqual({ exit: 0, lines: ["naked-types: 1 lower; the rest as they were"] });
    expect(written).toStrictEqual([[NAKED, JSON.parse(nakedOf(2))]]);
  });

  it("says every list is as it was where none has moved", async () => {
    // Arrange
    const { answer, written } = repoWith({ files: { [NAKED]: nakedOf(2), [SIZES]: SIZED } });

    // Act
    const said = await answer();

    // Assert
    expect(said).toStrictEqual({ exit: 0, lines: ["every list is as it was"] });
    expect(written).toStrictEqual([]);
  });
});

describe("lists:today, where it can't all be done", () => {
  it("ends 2 where the root has none of the checks, and never says all's as it was", async () => {
    // Arrange
    const { answer } = repoWith({ files: {}, ran: {} });

    // Act
    const said = await answer("/elsewhere");

    // Assert
    expect(said).toStrictEqual({
      exit: 2,
      lines: ["✗ /elsewhere has none of the checks that have a list"],
    });
  });

  it("leaves the list where something would rise, and lowers the others, ending 1", async () => {
    // Arrange
    const sized = SIZED.replace("14", "20");
    const { answer, written } = repoWith({ files: { [NAKED]: nakedOf(1), [SIZES]: sized } });

    // Act
    const { exit, lines } = await answer();

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe("✗ a.ts: 1 would rise to 2");
    expect(lines.at(-1)).toBe("folder-sizes: 1 lower; the rest as they were");
    expect(written.map(([file]) => file)).toStrictEqual([SIZES]);
  });
});

describe("lists:today, what a check says of a list it brought", () => {
  it("is told where it's something to be done, and not where it's how many rows there are", async () => {
    // Arrange
    const said = passing(shownWords("folder-sizes.approved.json: 1 rows"), []);
    const lines = [shownWords("✗ a rule has come to none: name it"), ...said.lines];
    const { answer } = repoWith({
      files: { [NAKED]: nakedOf(2), [SIZES]: SIZED },
      own: new Map([[listFileSchema.parse(SIZES), () => Promise.resolve({ ...said, lines })]]),
    });

    // Act
    const told = await answer();

    // Assert
    expect(told).toStrictEqual({
      exit: 0,
      lines: ["✗ a rule has come to none: name it", "every list is as it was"],
    });
  });
});

describe("lists:today --raise", () => {
  it("raises the one list it names, and no other", async () => {
    // Arrange
    const sized = SIZED.replace("14", "13");
    const { answer, written } = repoWith({ files: { [NAKED]: nakedOf(1), [SIZES]: sized } });

    // Act
    const { exit, lines } = await answer(...RAISE, ...BY);

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toBe("✗ src: 13 would rise to 14");
    expect(lines.at(-1)).toBe("naked-types: 1 higher; the rest as they were");
    expect(written).toStrictEqual([
      [
        NAKED,
        {
          approvedBy: [],
          rows: [{ file: "a.ts", most: 2, approvedBy: { ...APPROVAL } }],
          forGood: [],
        },
      ],
    ]);
  });

  it("says how it's run, and looks at nothing, where the approval isn't whole", async () => {
    // Arrange
    const { answer, written } = repoWith({ files: { [NAKED]: nakedOf(3) } });

    // Act
    const said = await answer(...RAISE);

    // Assert
    expect(said).toStrictEqual({ exit: 2, lines: [TODAY_USAGE] });
    expect(written).toStrictEqual([]);
  });
});

describe("lists:today --raise, a list it can't raise", () => {
  it("refuses the secrets scan's, says it's written by hand and how, and looks at nothing", async () => {
    // Arrange
    const { answer, written } = repoWith({
      files: { [NAKED]: nakedOf(3), [SIZES]: SIZED },
      ran: { ...RAN, "secrets-scan": RAN["coverage-exclusions-approved"] },
    });

    // Act
    const said = await answer("--raise", "secrets-scan-allowed", ...BY);

    // Assert
    expect(said).toStrictEqual({
      exit: 2,
      lines: [
        '✗ secrets-scan-allowed.approved.json is written by hand: its new row\'s `approved` begins with who and when, the time given: `devalbo, 2026-12-29T04:36:55.685Z: "yes"`',
      ],
    });
    expect(written).toStrictEqual([]);
  });

  it("refuses one whose check isn't here, and never says it's as it was", async () => {
    // Arrange
    const { answer, written } = repoWith({
      files: { [SIZES]: SIZED },
      ran: { "folder-sizes": RAN["folder-sizes"] },
    });

    // Act
    const said = await answer(...RAISE, ...BY);

    // Assert
    expect(said).toStrictEqual({
      exit: 2,
      lines: [`✗ ${NAKED} isn't raised: . has no naked-types to count for it`],
    });
    expect(written).toStrictEqual([]);
  });
});

describe("lists:today, a list that isn't there", () => {
  it("makes a list there's none of", async () => {
    // Arrange
    const { answer, written } = repoWith({ files: { [SIZES]: SIZED } });

    // Act
    const without = await answer();
    const made = await answer(...RAISE, ...BY);

    // Assert
    expect([without.exit, made.exit]).toStrictEqual([1, 0]);
    expect(without.lines[0]).toContain(`✗ ${NAKED} isn't there: --raise makes it`);
    expect(written.map(([file]) => file)).toStrictEqual([NAKED]);
  });

  it("lets a list be gone that a repo may be without", async () => {
    // Arrange
    const ran = { "coverage-exclusions-approved": RAN["coverage-exclusions-approved"] };
    const { answer } = repoWith({ files: {}, ran });

    // Act
    const said = await answer();

    // Assert
    expect(said).toStrictEqual({ exit: 0, lines: ["every list is as it was"] });
  });
});

describe("lists:today, a check that couldn't look, or broke", () => {
  it.each<readonly [Words, Ran, Words]>([
    [
      "couldn't look",
      { exit: 2, stdout: NOTHING, stderr: printed("no git\n") },
      `✗ naked-types couldn't look, so ${NAKED} is as it was\n  no git`,
    ],
    [
      "broke",
      { exit: null, stdout: NOTHING, stderr: NOTHING },
      `✗ naked-types couldn't look, so ${NAKED} is as it was`,
    ],
    [
      "printed something else",
      { exit: 0, stdout: printed("hello"), stderr: NOTHING },
      "✗ what naked-types printed",
    ],
  ])("ends 2, and leaves its list, where it %s", async (_what, ran, says) => {
    // Arrange
    const { answer, written } = repoWith({
      files: { [NAKED]: nakedOf(3) },
      ran: { "naked-types": ran },
    });

    // Act
    const { exit, lines } = await answer();

    // Assert
    expect(exit).toBe(2);
    expect(lines.join("\n")).toContain(says);
    expect(written).toStrictEqual([]);
  });
});

describe("lists:today, one check that couldn't look beside others that could", () => {
  it("ends 2, and still lowers the others", async () => {
    // Arrange
    const { answer, written } = repoWith({
      files: { [NAKED]: nakedOf(3), [SIZES]: SIZED.replace("14", "20") },
      ran: { ...RAN, "naked-types": { exit: 2, stdout: NOTHING, stderr: NOTHING } },
    });

    // Act
    const { exit } = await answer();

    // Assert
    expect(exit).toBe(2);
    expect(written.map(([file]) => file)).toStrictEqual([SIZES]);
  });
});

describe("lists:today, a list its own code brings", () => {
  it("is brought by that, and not by its counts", async () => {
    // Arrange
    const own: Parameters<typeof repoWith>[0]["own"] = new Map([
      [
        listFileSchema.parse(NAKED),
        ({ write }) => {
          write(jsonText({ approvedBy: [], rows: [] }));
          return Promise.resolve(passing(shownWords("brought by its own"), []));
        },
      ],
    ]);
    const { answer, written } = repoWith({ files: { [NAKED]: nakedOf(3) }, own });

    // Act
    const { lines } = await answer();

    // Assert
    expect(lines).toContain("naked-types: 1 gone; the rest as they were");
    expect(written).toStrictEqual([[NAKED, { approvedBy: [], rows: [] }]]);
  });
});
