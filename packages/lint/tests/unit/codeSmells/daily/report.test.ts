import { describe, expect, it } from "vitest";
import { codeSmellsListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import {
  codeSmellsDaily,
  DAILY_USAGE,
  logTextSchema,
  LOG_ARGS,
} from "#src/codeSmells/daily/command.ts";
import { commitAt, dailyOver, reportOver } from "#tests/helpers/repos/history.ts";
import { listOf } from "#tests/helpers/lists/smells.ts";
import type { Count } from "#tests/helpers/written.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";

/** What the dailies' part says (src/codeSmells/daily/; bfg's slice-424's criteria 1, 2, 6 and 7). */

const START = { list: listOf(["any", 2], ["let", 1500]) };
const RULE = "packages/lint/src/codeSmells/rules/typeSmells.ts";

/** So many of the smell at `index`, in the package at `at`: the first is held by both alike. */
const mostOf = (index: Count, at: Count) => (index === 0 ? 7 : index + at);

describe("where the smells stand", () => {
  it("gives today's rows and their total", () => {
    // Act
    const { rows, total } = dailyOver([START]);

    // Assert
    expect({ rows, total }).toStrictEqual({ rows: START.list.rows, total: 1502 });
  });

  it("points at the rows nearly gone, the ten largest, and a package with over half of a smell", () => {
    // Arrange
    const smells = ["unknown", "any", "satisfies", "cast", "as-const", "non-null"];
    const rows = ["packages/a", "packages/b"].flatMap((folder, at) =>
      smells.map((smell, index) => ({
        package: folder,
        part: "src",
        smell,
        most: mostOf(index, at),
      })),
    );

    // Act
    const { opportunities } = dailyOver([
      { list: codeSmellsListSchema.parse({ approvedBy: [APPROVAL], rows }) },
    ]);

    // Assert
    expect(opportunities.nearlyGone.map(({ most }) => most)).toStrictEqual([1, 2, 2]);
    expect(opportunities.largest).toHaveLength(10);
    expect(opportunities.largest[0]?.most).toBe(7);
    expect(opportunities.concentrated).toStrictEqual([
      { smell: "any", package: "packages/b", percent: 67 },
      { smell: "satisfies", package: "packages/b", percent: 60 },
      { smell: "cast", package: "packages/b", percent: 58 },
      { smell: "as-const", package: "packages/b", percent: 56 },
      { smell: "non-null", package: "packages/b", percent: 55 },
    ]);
  });
});

describe("the one line", () => {
  it("tells what the code did from what the rules did, neither netted", () => {
    // Act
    const { line } = dailyOver([
      START,
      { list: listOf(["any", 3], ["let", 1400]) },
      { list: listOf(["any", 3], ["let", 1390]), changed: [RULE] },
    ]);

    // Assert
    expect(line).toBe(
      "code-smells: 1,393 (+1 −100 by code, −10 by classification); 0 rows at 1 or 2",
    );
  });

  it("flags a mixed landing and an unreadable one, neither in the two figures", () => {
    // Act
    const { line } = dailyOver([
      { list: listOf(["let", 5]) },
      { list: listOf(["let", 2]), changed: [RULE, "packages/p/src/a.ts"] },
      { list: "{" },
      { list: listOf(["let", 2]) },
    ]);

    // Assert
    expect(line).toBe(
      [
        "code-smells: 2 (+0 by code, +0 by classification)",
        "1 row at 1 or 2",
        `⚑ ${commitAt(1).slice(0, 8)} mixed: +0 −3`,
        `⚑ ${commitAt(2).slice(0, 8)} unreadable: code-smells.approved.json: not JSON`,
        `⚑ ${commitAt(3).slice(0, 8)} unreadable: the one before it: code-smells.approved.json: not JSON`,
      ].join("; "),
    );
  });
});

const textAt = () => null;

describe("the part's exits", () => {
  it("is 0 with the object, a row raised or not", () => {
    // Act
    const { exit } = reportOver([START, { list: listOf(["let", 1600]) }]);

    // Assert
    expect(exit).toBe(0);
  });

  it("is 2 where today's list can't be read", () => {
    // Act
    const answer = reportOver([START, { list: "{" }]);

    // Assert
    expect(answer).toStrictEqual({ exit: 2, lines: ["✗ code-smells.approved.json: not JSON"] });
  });

  it("is 2 where git can't say the head, or read its history", () => {
    // Act
    const answers = [
      codeSmellsDaily([], { head: () => null, logSince: () => logTextSchema.parse(""), textAt }),
      codeSmellsDaily([], { head: () => commitAt(1), logSince: () => null, textAt }),
    ];

    // Assert
    expect(answers.map(({ exit }) => exit)).toStrictEqual([2, 2]);
  });

  it.each([[["--since"]], [["--since", "main"]], [["x"]]])(
    "says how it's run, given %j",
    (argv) => {
      // Act
      const answer = codeSmellsDaily(argv, {
        head: () => null,
        logSince: () => null,
        textAt: () => null,
      });

      // Assert
      expect(answer).toStrictEqual({ exit: 1, lines: [DAILY_USAGE] });
    },
  );
});

describe("the log it reads", () => {
  it("is main's own line, and a merge's files by its first parent: without both, a land isn't one landing", () => {
    // Act
    const asked = LOG_ARGS.filter((word) => word.includes("first-parent"));

    // Assert
    expect(asked).toStrictEqual(["--first-parent", "--diff-merges=first-parent"]);
  });
});
