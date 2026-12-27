/** From bfg-mono-repo's tooling/scripts/tests/packages/conventionCommand.test.ts at 7ce6e0de0. */
import { shownWords } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { USAGE } from "#src/convention/conventionCommand.ts";
import {
  ALIKE,
  conventionsOver,
  GIVEN,
  LIST,
  listed,
  listText,
  LOOSE,
  OTHERWISE,
  runnerOf,
  TASKS,
} from "./conventionWorkspaces.ts";

/** The list made, and brought down to what's there (src/convention/conventionCommand.ts). */

const WORDS = ["--today", "--approved-by", "a maintainer, today"];

/** What there is of each, counted whatever the list says. */
const TYPES = { of: "task/types", in: "tools/saw", many: 1, needsApproval: true };
const STRICT = { of: "tsconfig/strict", in: "tools/saw", many: 1, needsApproval: true };

describe("config-by-convention --today", () => {
  it("makes a list of what's there, by the words given, where there's none", () => {
    // Arrange
    const { run, written } = conventionsOver(LOOSE, OTHERWISE);
    const words = { why: "there as the list was made", approvedBy: "a maintainer, today" };

    // Act
    const answer = run(...WORDS);

    // Assert
    expect(answer).toStrictEqual({
      exit: 0,
      counts: [TYPES, STRICT],
      lines: [`${LIST}: 2 rows`],
    });
    expect(written).toStrictEqual([
      listText(
        { kind: "tsconfig", folder: "tools/saw", part: "strict", ...words },
        { kind: "task", folder: "tools/saw", task: "types", runs: "check src", ...words },
      ),
    ]);
  });
});

describe("config-by-convention --today, a list made or lowered", () => {
  it("lists a task that isn't there as running nothing", () => {
    // Arrange
    const { run, written } = conventionsOver(ALIKE, runnerOf(TASKS.slice(1)));

    // Act
    run(...WORDS);

    // Assert
    expect(written.join("")).toContain('"runs": null');
  });

  it("takes out the rows nothing needs, and keeps the rest as they are", () => {
    // Arrange
    const kept = { kind: "tsconfig", folder: "tools/saw", part: "strict" };
    const { run, written } = conventionsOver({
      ...LOOSE,
      ...listed(kept, { kind: "tsconfig", folder: "tools/file", part: "strict" }),
    });

    // Act
    const answer = run("--today");

    // Assert
    expect(answer).toStrictEqual({ exit: 0, counts: [STRICT], lines: [`${LIST}: 1 rows`] });
    expect(written).toStrictEqual([listText({ ...kept, ...GIVEN })]);
  });
});

const NOTHING_WRITTEN = [
  {
    what: "a difference that isn't on it",
    files: { ...LOOSE, ...listed() },
    argv: ["--today"],
    last: `✗ ${LIST} is as it was: put each right, or add its row, with why and the words approving it`,
    exit: 1,
  },
  {
    what: "tests nothing runs, which no row lets by",
    files: { ...ALIKE, "tools/saw/tests/a.spec.ts": shownWords("") },
    argv: WORDS,
    last: `✗ ${LIST} is as it was: put each right, or add its row, with why and the words approving it`,
    exit: 1,
  },
  {
    what: "no list and no words",
    files: LOOSE,
    argv: ["--today"],
    last: `✗ ${LIST} isn't there: --today --approved-by "<words>" makes it`,
    exit: 1,
  },
  {
    what: "words for a list that's there",
    files: { ...LOOSE, ...listed() },
    argv: WORDS,
    last: USAGE,
    exit: 2,
  },
];

describe("config-by-convention --today, with nothing to write", () => {
  it.each(NOTHING_WRITTEN)("writes nothing for $what", ({ files, argv, last, exit }) => {
    // Arrange
    const { run, written } = conventionsOver(files);

    // Act
    const answer = run(...argv);

    // Assert
    expect([answer.exit, answer.lines.at(-1), written]).toStrictEqual([exit, last, []]);
  });
});
