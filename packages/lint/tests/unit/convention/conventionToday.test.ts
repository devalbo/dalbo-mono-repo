/** From bfg-mono-repo's tooling/scripts/tests/packages/conventionCommand.test.ts at 7ce6e0de0. */
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { APPROVAL } from "#tests/helpers/lists/approval.ts";
import {
  ALIKE,
  conventionsOver,
  GIVEN,
  LIST,
  listed,
  listWritten,
  LOOSE,
  OTHERWISE,
  runnerOf,
  TASKS,
} from "./conventionWorkspaces.ts";

/** The list made, and brought down to what's there (src/convention/conventionCommand.ts). */

/** What there is of each, counted whatever the list says. */
const TYPES = { of: "task/types", in: "tools/saw", many: 1, needsApproval: true };
const STRICT = { of: "tsconfig/strict", in: "tools/saw", many: 1, needsApproval: true };

describe("conventionsToday", () => {
  it("makes a list of what's there, by the approval given, where there's none", async () => {
    // Arrange
    const { brought, written } = conventionsOver(LOOSE, OTHERWISE);
    const words = { why: "there as the list was made", approvedBy: APPROVAL };

    // Act
    const answer = await brought(APPROVAL);

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: [TYPES, STRICT],
      lines: [`${LIST}: 2 rows`],
    });
    expect(written).toStrictEqual([
      listWritten(
        [APPROVAL],
        { kind: "tsconfig", folder: "tools/saw", part: "strict", ...words },
        { kind: "task", folder: "tools/saw", task: "types", runs: "check src", ...words },
      ),
    ]);
  });
});

describe("conventionsToday, a list made or lowered", () => {
  it("lists a task that isn't there as running nothing", async () => {
    // Arrange
    const { brought, written } = conventionsOver(ALIKE, runnerOf(TASKS.slice(1), "here"));

    // Act
    await brought(APPROVAL);

    // Assert
    expect(JSON.stringify(written)).toContain('"runs":null');
  });

  it("takes out the rows nothing needs, and keeps the rest as they are", async () => {
    // Arrange
    const kept = { kind: "tsconfig", folder: "tools/saw", part: "strict" };
    const { brought, written } = conventionsOver(
      {
        ...LOOSE,
        ...listed(kept, { kind: "tsconfig", folder: "tools/file", part: "strict" }),
      },
      runnerOf(TASKS, "here"),
    );

    // Act
    const answer = await brought(null);

    // Assert
    expect(answer).toStrictEqual({ exit: 0, counts: [STRICT], lines: [`${LIST}: 1 rows`] });
    expect(written).toStrictEqual([listWritten([], { ...kept, ...GIVEN })]);
  });
});

describe("conventionsToday, what it can't ask", () => {
  it("exits 2 and writes nothing where the runner can't be asked", async () => {
    // Arrange
    const { brought, written } = conventionsOver(ALIKE, runnerOf(null, "here"));

    // Act
    const { exit } = await brought(null);

    // Assert
    expect({ exit, written }).toStrictEqual({ exit: 2, written: [] });
  });
});

const NOTHING_WRITTEN = [
  {
    what: "a difference that isn't on it",
    files: { ...LOOSE, ...listed() },
    approval: null,
    last: `✗ ${LIST} is as it was: put each right, or add its row, with why and an approval of it`,
    exit: 1,
  },
  {
    what: "tests nothing runs, which no row lets by",
    files: { ...ALIKE, "tools/saw/tests/a.spec.ts": shownWords("") },
    approval: APPROVAL,
    last: `✗ ${LIST} is as it was: put each right, or add its row, with why and an approval of it`,
    exit: 1,
  },
  {
    what: "no list and no approval",
    files: LOOSE,
    approval: null,
    last: `✗ ${LIST} isn't there: --raise makes it, with who approved it, when, what they were asked and their words`,
    exit: 1,
  },
  {
    what: "an approval for a list that's there, whose rows say why",
    files: { ...LOOSE, ...listed() },
    approval: APPROVAL,
    last: `✗ ${LIST} is as it was: put each right, or add its row, with why and an approval of it`,
    exit: 1,
  },
  {
    what: "no list, and nothing to list",
    files: ALIKE,
    approval: null,
    last: `${LIST}: not there, and nothing to list`,
    exit: 0,
  },
];

describe("conventionsToday, with nothing to write", () => {
  it.each(NOTHING_WRITTEN)("writes nothing for $what", async ({ files, approval, last, exit }) => {
    // Arrange
    const { brought, written } = conventionsOver(files, runnerOf(TASKS, "here"));

    // Act
    const answer = await brought(approval);

    // Assert
    expect([answer.exit, answer.lines.at(-1), written]).toStrictEqual([exit, last, []]);
  });
});
