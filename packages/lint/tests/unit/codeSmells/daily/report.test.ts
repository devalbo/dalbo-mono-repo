import { answers, failsBy } from "dalbo-version-control/shared-test";
import { describe, expect, it, vi } from "vitest";
import { codeSmellsListSchema } from "#src/codeSmells/codeSmells.contract.ts";
import { type AsksDaily, codeSmellsDaily, DAILY_USAGE } from "#src/codeSmells/daily/command.ts";
import { asksOver, commitAt, dailyOver, reportOver } from "#tests/helpers/repos/history.ts";
import { listOf } from "#tests/helpers/lists/smells.ts";
import type { Count, Words } from "#tests/helpers/written.ts";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";

/** What the dailies' part says (src/codeSmells/daily/; bfg's slice-424's criteria 1, 2, 6 and 7). */

const START = { list: listOf(["any", 2], ["let", 1500]) };
const RULE = "packages/lint/src/codeSmells/rules/typeSmells.ts";

/** So many of the smell at `index`, in the package at `at`: the first is held by both alike. */
const mostOf = (index: Count, at: Count) => (index === 0 ? 7 : index + at);

describe("where the smells stand", () => {
  it("gives today's rows and their total", async () => {
    // Act
    const { rows, total } = await dailyOver([START], null);

    // Assert
    expect({ rows, total }).toStrictEqual({ rows: START.list.rows, total: 1502 });
  });

  it("points at the rows nearly gone, the ten largest, and a package with over half of a smell", async () => {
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
    const { opportunities } = await dailyOver(
      [{ list: codeSmellsListSchema.parse({ approvedBy: [APPROVAL], rows }) }],
      null,
    );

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
  it("tells what the code did from what the rules did, neither netted", async () => {
    // Act
    const { line } = await dailyOver(
      [
        START,
        { list: listOf(["any", 3], ["let", 1400]) },
        { list: listOf(["any", 3], ["let", 1390]), changed: [RULE] },
      ],
      null,
    );

    // Assert
    expect(line).toBe(
      "code-smells: 1,393 (+1 −100 by code, −10 by classification); 0 rows at 1 or 2",
    );
  });

  it("flags a mixed landing and an unreadable one, neither in the two figures", async () => {
    // Act
    const { line } = await dailyOver(
      [
        { list: listOf(["let", 5]) },
        { list: listOf(["let", 2]), changed: [RULE, "packages/p/src/a.ts"] },
        { list: "{" },
        { list: listOf(["let", 2]) },
      ],
      null,
    );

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

const unread = () => failsBy("it broke");
/** All it asks, none of which can be answered. */
const BROKEN: AsksDaily = { at: unread, steps: unread, textsAt: unread };

describe("the part's exits", () => {
  it("is 0 with the object, a row raised or not", async () => {
    // Act
    const { exit } = await reportOver([START, { list: listOf(["let", 1600]) }], null);

    // Assert
    expect(exit).toBe(0);
  });

  it("is 2 where today's list can't be read", async () => {
    // Act
    const answer = await reportOver([START, { list: "{" }], null);

    // Assert
    expect(answer).toStrictEqual({ exit: 2, lines: ["✗ code-smells.approved.json: not JSON"] });
  });

  it.each([[["--since"]], [["--since", "main"]], [["x"]]])(
    "says how it's run, given %j",
    async (argv) => {
      // Act
      const answer = await codeSmellsDaily(argv, BROKEN);

      // Assert
      expect(answer).toStrictEqual({ exit: 1, lines: [DAILY_USAGE] });
    },
  );
});

describe("the part, where version control can't answer", () => {
  it.each<readonly [what: Words, answered: Partial<AsksDaily>]>([
    ["which commit it's at", {}],
    ["the history", { at: () => answers(commitAt(1)) }],
    ["the list", { at: () => answers(commitAt(1)), steps: () => answers([]) }],
  ])("is 2 where %s can't be told", async (_what, answered) => {
    // Act
    const answer = await codeSmellsDaily([], { ...BROKEN, ...answered });

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      lines: ["✗ main's history couldn't be read: it broke"],
    });
  });
});

/** The same, but that nothing can be read at `broken`. */
const unreadAt = (asks: AsksDaily, broken: ReturnType<typeof commitAt>): AsksDaily => ({
  ...asks,
  textsAt: (root, commit, paths) =>
    commit === broken ? unread() : asks.textsAt(root, commit, paths),
});

describe("the part, where one commit can't be read", () => {
  it.each([
    ["on its own side", 2],
    ["on the side before it", 1],
  ])("is 2 where a landing's files can't be read %s", async (_which, broken) => {
    // Arrange
    const asks = asksOver([START, START, START, START]);

    // Act
    const answer = await codeSmellsDaily([], unreadAt(asks, commitAt(broken)));

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      lines: ["✗ main's history couldn't be read: it broke"],
    });
  });

  it("is 2, naming the commit, where one of main's isn't here", async () => {
    // Arrange
    const commit = commitAt(1);
    const textsAt: AsksDaily["textsAt"] = () => Promise.resolve({ is: "commit-unknown", commit });

    // Act
    const answer = await codeSmellsDaily([], { ...asksOver([START, START]), textsAt });

    // Assert
    expect(answer).toStrictEqual({
      exit: 2,
      lines: [`✗ main's history couldn't be read: no commit ${commit} here`],
    });
  });

  it("lets a fault of our own through, as no answer of version control's", async () => {
    // Arrange
    const ours = new TypeError("a fault of ours");

    // Act
    const answer = codeSmellsDaily([], { ...BROKEN, at: () => Promise.reject(ours) });

    // Assert
    await expect(answer).rejects.toBe(ours);
  });
});

describe("what it asks for", () => {
  it("is no landing older than the one that brought the list, and each one's files by one question a side", async () => {
    // Arrange
    const asks = asksOver([{ list: null }, { list: null }, START, START]);
    const textsAt = vi.fn<AsksDaily["textsAt"]>(asks.textsAt);

    // Act
    await codeSmellsDaily([], { ...asks, textsAt });

    // Assert
    const lists = ["code-smells.approved.json"];
    expect(textsAt.mock.calls.map(([, commit, paths]) => [commit, paths])).toStrictEqual([
      [commitAt(3), lists],
      [commitAt(2), lists],
      [commitAt(3), lists],
      [commitAt(1), lists],
      [commitAt(2), lists],
    ]);
  });
});
