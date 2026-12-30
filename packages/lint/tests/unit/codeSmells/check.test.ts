/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/check.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import {
  listedTwice,
  listRaised,
  listToday,
  rowsAt,
  smellCounts,
  smellsJudged,
} from "#src/codeSmells/check.ts";
import { siteFileSchema, keptListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { listOf, site } from "#tests/helpers/lists/smells.ts";
import { APPROVAL, BEFORE } from "#tests/helpers/lists/approval.ts";

/** code-smells' counts against its list, and the list brought to them (src/codeSmells/check.ts). */

const LIST = "code-smells.approved.json";

describe("smellsJudged, passing", () => {
  it("passes counts at their rows", () => {
    // Act
    const judged = smellsJudged([site("let", 1, "src"), site("let", 2, "src")], listOf(["let", 2]));

    // Assert
    expect(judged).toStrictEqual({
      exit: 0,
      counts: [{ of: "let", in: "packages/p/src/a.ts", many: 2, needsApproval: true }],
      lines: [`code-smells ✓: 2 smells, each count as ${LIST} has it`],
    });
  });

  it("passes no sites and no rows", () => {
    // Act
    const { exit } = smellsJudged([], listOf());

    // Assert
    expect(exit).toBe(0);
  });
});

describe("smellsJudged, refusing", () => {
  it("names each site of a count past its row, or with none", () => {
    // Act
    const judged = smellsJudged(
      [site("let", 1, "src"), site("let", 2, "src"), site("cast", 3, "tests")],
      listOf(["let", 1]),
    );

    // Assert
    expect(judged).toStrictEqual({
      exit: 1,
      counts: [
        { of: "cast", in: "packages/p/src/a.ts", many: 1, needsApproval: true },
        { of: "let", in: "packages/p/src/a.ts", many: 2, needsApproval: true },
      ],
      lines: [
        `✗ packages/p src: let: 2, past the 1 ${LIST} allows`,
        "    packages/p/src/a.ts:1",
        "    packages/p/src/a.ts:2",
        `✗ packages/p tests: cast: 1, past the 0 ${LIST} allows`,
        "    packages/p/src/a.ts:3",
        "code-smells ✗: 2 past, 0 under, 0 listed twice, of 3 smells",
      ],
    });
  });

  it("names a count's sites by file, then line, whatever order the lint gave them in", () => {
    // Arrange
    const [first, second] = [site("let", 2, "src"), site("let", 10, "src")];
    const other = { ...first, file: siteFileSchema.parse("packages/p/src/b.ts") };

    // Act
    const { lines } = smellsJudged(
      [first, other, second, { ...other, line: second.line }, first],
      listOf(),
    );

    // Assert
    expect(lines.slice(1, -1)).toStrictEqual([
      "    packages/p/src/a.ts:2",
      "    packages/p/src/a.ts:2",
      "    packages/p/src/a.ts:10",
      "    packages/p/src/b.ts:2",
      "    packages/p/src/b.ts:10",
    ]);
  });
});

describe("smellsJudged, refusing the list", () => {
  it("says to lower a row a count is under, and to take one out with none", () => {
    // Act
    const { lines } = smellsJudged([site("let", 1, "src")], listOf(["any", 1], ["let", 3]));

    // Assert
    expect(lines).toStrictEqual([
      `✗ ${LIST} allows packages/p src: any 1, and there's none: take its row out`,
      `✗ ${LIST} allows packages/p src: let 3, and there's 1: lower it to that`,
      "code-smells ✗: 0 past, 2 under, 0 listed twice, of 1 smell",
    ]);
  });

  it("refuses a row listed twice, whichever has today's count", () => {
    // Arrange
    const list = listOf(["let", 1], ["let", 1]);

    // Act
    const { exit, lines } = smellsJudged([site("let", 1, "src")], list);

    // Assert
    expect(exit).toBe(1);
    expect(lines).toContain(`✗ ${LIST} lists packages/p src: let twice`);
    expect(listedTwice(list)).toHaveLength(1);
  });
});

describe("smellCounts", () => {
  it("counts each smell in each file, which add up to a row for its package's part", () => {
    // Arrange
    const [one, two] = [site("let", 1, "src"), site("let", 2, "src")];
    const other = { ...one, file: siteFileSchema.parse("packages/p/src/b.ts") };

    // Act
    const counts = smellCounts([other, one, two]);

    // Assert
    expect(counts.map(({ in: file, many }) => [file, many])).toStrictEqual([
      ["packages/p/src/a.ts", 2],
      ["packages/p/src/b.ts", 1],
    ]);
    expect(rowsAt([other, one, two]).map(({ most }) => most)).toStrictEqual([3]);
  });
});

describe("rowsAt", () => {
  it("gives a row a count, by package, then part, then smell, in byte order", () => {
    // Act
    const rows = rowsAt([
      site("let", 1, "tests"),
      site("let", 2, "src"),
      site("any", 3, "src"),
      site("let", 4, "src"),
    ]);

    // Assert
    expect(rows.map(({ part, smell, most }) => [part, smell, most])).toStrictEqual([
      ["src", "any", 1],
      ["src", "let", 2],
      ["tests", "let", 1],
    ]);
  });
});

describe("listToday", () => {
  it("lowers a row, takes out one at none, and keeps who approved one", () => {
    // Act
    const { lowered, wouldRise } = listToday(
      [site("let", 1, "src")],
      listOf(["any", 1], ["let", 3, APPROVAL]),
    );

    // Assert
    expect(wouldRise).toStrictEqual([]);
    expect(lowered).toStrictEqual(listOf(["let", 1, APPROVAL]));
  });

  it("changes nothing where a row would rise, another lower or not, and names it", () => {
    // Act
    const today = listToday([site("let", 1, "src"), site("cast", 2, "src")], listOf(["let", 2]));

    // Assert
    expect(today).toStrictEqual({ lowered: null, wouldRise: listOf(["cast", 1]).rows });
  });

  it("makes no list by itself", () => {
    // Act
    const today = listToday([site("let", 1, "src")], null);

    // Assert
    expect(today).toStrictEqual({ lowered: null, wouldRise: listOf(["let", 1]).rows });
  });
});

describe("a list as an old commit has it", () => {
  it("is read for its counts, whether its approvals were sentences or are in parts", () => {
    // Arrange
    const row = { package: "packages/p", part: "src", smell: "let", most: 1 };
    const rows = [
      { ...row, approvedBy: "devalbo, that day: yes" },
      { ...row, approvedBy: APPROVAL },
    ];

    // Act
    const read = keptListSchema.parse({ approvedBy: "devalbo, that day: yes", rows });

    // Assert
    expect(read.rows).toStrictEqual([row, { ...row, approvedBy: APPROVAL }]);
  });
});

describe("listRaised", () => {
  it("puts the approval on each row that rose, and on no other", () => {
    // Act
    const raised = listRaised(
      [site("any", 1, "src"), site("cast", 2, "src"), site("let", 3, "src"), site("let", 4, "src")],
      listOf(["any", 2, BEFORE], ["let", 1]),
      APPROVAL,
    );

    // Assert
    expect(raised).toStrictEqual(
      listOf(["any", 1, BEFORE], ["cast", 1, APPROVAL], ["let", 2, APPROVAL]),
    );
  });

  it("makes a list approved by it, with none on a row", () => {
    // Act
    const made = listRaised([site("let", 1, "src")], null, APPROVAL);

    // Assert
    expect(made).toStrictEqual(listOf(["let", 1]));
  });
});
