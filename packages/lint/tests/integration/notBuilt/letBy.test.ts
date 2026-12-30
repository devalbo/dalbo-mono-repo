import { PROGRAM_LIMIT_MS } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { type Came, runOf, runWith } from "./letByRepo.ts";

/**
 * slice-041: a row tagged `not-built:` is let by only while it fails because that very thing isn't built. By real runs of
 * Vitest and quickpickle, since what they do with an error, a hook and a skip is what the design rests on. By cl-rv1, who doesn't build it.
 */

const TAG = "@not-built:item-404";
type Line = Parameters<typeof runOf>[0];
type Row = readonly [name: Line, tag: Line, ...steps: readonly Line[]];

const featureOf = (rows: readonly Row[]): Line =>
  [
    "Feature: a",
    ...rows.flatMap(([name, tag, ...steps]) => [tag, `Scenario: ${name}`, ...steps]),
  ].join("\n");
/** What came of each row, by its name: titles may have their tags after it. */
const outs = (rows: readonly Row[], came: readonly Came[]) =>
  rows.map(([name]) => [
    name,
    ...came.filter(({ title }) => title.startsWith(`Scenario: ${name}`)).map(({ out }) => out),
  ]);
/** The lines that count: a row's own line has its tag in it too. */
const counted = (printed: Line, words: Line) =>
  printed.split("\n").filter((line) => !line.includes("Scenario") && line.includes(words));

const LET_BY: readonly Row[] = [
  ["at its Given", TAG, "Given a jujutsu repo", "Then jujutsu answers"],
  ["at its Then", TAG, "Given a git repo", "Then jujutsu answers", "And git answers"],
  ["at its last step", TAG, "Given a git repo", "Then jujutsu answers"],
  ["at its only step", TAG, "Given a jujutsu repo"],
];
const FAILS: readonly Row[] = [
  ["for another item", TAG, "Given a fossil repo"],
  ["by a plain error", TAG, "Given a git repo", "Then it's wrong"],
  ["by a crash", TAG, "Given a git repo", "Then it crashes"],
  ["by a time limit", TAG, "Given a git repo", "Then it waits for ever"],
  ["by words alone", TAG, "Given a git repo", "Then an error only says so"],
  ["by a mistyped name", TAG, "Given a jujitsu repo"],
  ["thrown before", TAG, "Given a hook before the judge's will throw", "And a jujutsu repo"],
  ["thrown after", TAG, "Given a hook after the judge's will throw", "And a jujutsu repo"],
  [
    "added before",
    TAG,
    "Given a hook before the judge's will add to the error",
    "And a jujutsu repo",
  ],
  [
    "added after",
    TAG,
    "Given a hook after the judge's will add to the error",
    "And a jujutsu repo",
  ],
  ["with no tag", "", "Given a jujutsu repo"],
];

describe("a tagged row that fails because its thing isn't built", () => {
  it(
    "is let by at any step, its last too, and counted there",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const feature = featureOf(LET_BY);

      // Act
      const { exit, printed, came } = await runOf(feature);

      // Assert
      expect(outs(LET_BY, came), printed).toStrictEqual(LET_BY.map(([name]) => [name, "let by"]));
      expect(counted(printed, "4 for item-404")).toHaveLength(1);
      expect(exit).toBe("0");
    },
  );

  it(
    "is counted by what it waits for, once in each project, and the blocked on a line of their own",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const feature = featureOf([
        ["one", TAG, "Given a jujutsu repo"],
        ["two", TAG, "Given a jujutsu repo"],
        ["three", TAG, "Given a jujutsu repo"],
        ["four", "@not-built:item-405", "Given a fossil repo"],
        ["five", "@blocked-by:item-406", "Given a jujutsu repo"],
        ["six", "", "Given a git repo"],
      ]);

      // Act
      const { exit, printed } = await runWith(feature, { projects: ["one", "another"] });

      // Assert
      expect(counted(printed, "6 for item-404"), printed).toHaveLength(1);
      expect(counted(printed, "2 for item-405")).toHaveLength(1);
      expect(counted(printed, "item-406")).toStrictEqual([
        "skipped, as written beside them: 2 by blocked-by:item-406",
      ]);
      expect(exit).toBe("0");
    },
  );
});

describe("a tagged row that fails for anything else", () => {
  it("fails, each way, and none is counted", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const feature = featureOf(FAILS);

    // Act
    const { exit, printed, came } = await runOf(feature);

    // Assert
    expect(outs(FAILS, came), printed).toStrictEqual(FAILS.map(([name]) => [name, "failed"]));
    expect(counted(printed, " for item-")).toStrictEqual([]);
    expect(exit).toBe("1");
  });
});

describe("a tagged row that passes", () => {
  it("fails, saying to take the tag off", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const feature = featureOf([["built now", TAG, "Given a git repo"]]);

    // Act
    const { exit, came } = await runOf(feature);

    // Assert
    expect(came.map(({ out }) => out)).toStrictEqual(["failed"]);
    expect(came[0]?.said).toContain("not-built:item-404: it passes now: take the tag off");
    expect(exit).toBe("1");
  });
});

/** An Outline of two `Examples`: one with no tag, on `system`, and one tagged. */
const outlineOn = (system: Line): Line =>
  [
    "Feature: a",
    "Scenario Outline: on <system>",
    "Given a <system> repo",
    "Examples:",
    "| system |",
    `| ${system} |`,
    TAG,
    "Examples:",
    "| system |",
    "| jujutsu |",
  ].join("\n");

describe("an Outline's Examples", () => {
  it("have the tag for their own rows alone", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const [built, notBuilt] = [outlineOn("git"), outlineOn("jujutsu")];

    // Act
    const right = await runOf(built);
    const wrong = await runOf(notBuilt);

    // Assert
    expect(
      right.came.map(({ out }) => out),
      right.printed,
    ).toStrictEqual(["passed", "let by"]);
    expect(
      wrong.came.map(({ out }) => out),
      wrong.printed,
    ).toStrictEqual(["failed", "let by"]);
    expect([right.exit, wrong.exit]).toStrictEqual(["0", "1"]);
  });
});

describe("the run's end", () => {
  it(
    "fails the run, by name, for a tagged row that skipped itself",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const feature = featureOf([
        ["never judged", TAG, "Given the row skips itself"],
        ["let by", TAG, "Given a jujutsu repo"],
      ]);

      // Act
      const { exit, printed, refused } = await runOf(feature);

      // Assert
      expect(exit, printed).toBe("1");
      expect(refused).not.toContain("let by");
      expect(refused).toContain("never judged");
      expect(counted(printed, "1 for item-404")).toHaveLength(1);
    },
  );

  it(
    "fails the run, by name, for one that passed where the package has no judge",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const feature = featureOf([["never judged", TAG, "Given a git repo"]]);

      // Act
      const { exit, printed, refused, came } = await runWith(feature, { judge: "none" });

      // Assert
      expect(
        came.map(({ out }) => out),
        printed,
      ).toStrictEqual(["passed"]);
      expect(exit).toBe("1");
      expect(refused).toContain("never judged");
    },
  );
});

describe("the run's end, of what it has nothing to hold", () => {
  it(
    "holds none that Vitest was told to leave out, by a name",
    { timeout: PROGRAM_LIMIT_MS },
    async () => {
      // Arrange
      const feature = featureOf([
        ["wanted", TAG, "Given a jujutsu repo"],
        ["left out", TAG, "Given a jujutsu repo"],
      ]);

      // Act
      const { exit, printed, refused } = await runWith(feature, { only: "wanted" });

      // Assert
      expect(exit, printed).toBe("0");
      expect(refused).not.toContain("left out");
      expect(counted(printed, "1 for item-404")).toHaveLength(1);
    },
  );

  it("says nothing of it where no row is tagged", { timeout: PROGRAM_LIMIT_MS }, async () => {
    // Arrange
    const feature = featureOf([["plain", "", "Given a git repo"]]);

    // Act
    const { exit, printed } = await runOf(feature);

    // Assert
    expect(exit, printed).toBe("0");
    expect(printed).not.toMatch(/not built|let by/u);
  });
});
