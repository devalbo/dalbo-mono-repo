import { describe, expect, it } from "vitest";
import { filePathSchema } from "dalbo-facts";
import type { BranchAsked, BranchAt, DoSteps } from "dalbo-version-control";
import { gitBranches } from "dalbo-version-control-git";
import { askedOf, gitThatHas, type LineHas, type RepoHas } from "#tests/helpers/branchesModel.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** What git has of each started slice's branch (slice-059, Designs 5 and 6): three commands, asked by the line and never by the slice. */

const TOP = filePathSchema.parse("/repo");
const NOTHING_ON: LineHas = { merged: [], plansOf: [] };

/** `line` with all of slice-b on it, its plan too. */
const ALL_ON: LineHas = { merged: ["slice-b"], plansOf: ["slice-b"] };

const nobody: DoSteps = () => Promise.reject(new Error("no start's asked for"));
type Asking = Parameters<typeof gitBranches>[0];
const branchesAt = (runner: Asking) => gitBranches(runner, nobody).branchesAt;

/** What's answered of `asked` by a git that has `has`. */
const answersOf = (has: RepoHas, ...asked: readonly BranchAsked[]) =>
  branchesAt(gitThatHas(has).runner)(TOP, asked);

describe("a branch begun on another", () => {
  const JUST_MADE: LineHas = { merged: ["slice-b"], plansOf: [] };
  const rows: readonly (readonly [BranchAt, LineHas, LineHas])[] = [
    ["own-work", NOTHING_ON, NOTHING_ON],
    ["nothing-yet", NOTHING_ON, JUST_MADE],
    ["nothing-yet", JUST_MADE, JUST_MADE],
    ["on-started-on", NOTHING_ON, ALL_ON],
    ["on-started-on", JUST_MADE, ALL_ON],
    ["on-main", ALL_ON, NOTHING_ON],
    ["on-main", ALL_ON, ALL_ON],
  ];

  it.each(rows)("is %s, main having %j and the one it began on %j", async (at, main, line) => {
    // Act
    const found = await valueOf(
      answersOf(
        { branches: ["main", "slice-a", "slice-b"], lines: { main, "slice-a": line } },
        askedOf("slice-b", "slice-a"),
      ),
    );

    // Assert
    expect(found).toStrictEqual([at]);
  });

  it("has its own work where its plan is there and a commit isn't", async () => {
    // Arrange
    const more = { merged: [], plansOf: ["slice-b"] };

    // Act
    const found = await valueOf(
      answersOf(
        { branches: ["main", "slice-a", "slice-b"], lines: { main: more, "slice-a": more } },
        askedOf("slice-b", "slice-a"),
      ),
    );

    // Assert
    expect(found).toStrictEqual(["own-work"]);
  });
});

describe("a branch begun on main", () => {
  const rows: readonly (readonly [BranchAt, LineHas])[] = [
    ["own-work", NOTHING_ON],
    ["nothing-yet", { merged: ["slice-b"], plansOf: [] }],
    ["on-main", ALL_ON],
  ];

  it.each(rows)("is %s, main having %j, and main is asked once", async (at, main) => {
    // Arrange
    const { runner, seen } = gitThatHas({ branches: ["main", "slice-b"], lines: { main } });

    // Act
    const found = await valueOf(branchesAt(runner)(TOP, [askedOf("slice-b", "main")]));

    // Assert
    expect(found).toStrictEqual([at]);
    expect(seen.map(({ command }) => command).toSorted()).toStrictEqual([
      "--no-replace-objects for-each-ref --format=%(refname:lstrip=2) refs/heads",
      "--no-replace-objects for-each-ref --merged=refs/heads/main --format=%(refname:lstrip=2) refs/heads",
      "--no-replace-objects ls-tree -r --full-tree --name-only refs/heads/main -- docs/dalbo/plans/slice-b.md",
    ]);
  });
});

describe("branches that aren't there", () => {
  it("are gone, each asked beside one still answered, in the order asked", async () => {
    // Act
    const found = await valueOf(
      answersOf(
        { branches: ["main", "slice-b"], lines: { main: ALL_ON } },
        askedOf("slice-c", "main"),
        askedOf("slice-b", "main"),
        askedOf("slice-d", "slice-c"),
      ),
    );

    // Assert
    expect(found).toStrictEqual(["gone", "on-main", "gone"]);
  });

  it("have nothing on them where another began there: main alone answers for it", async () => {
    // Arrange
    const has: RepoHas = {
      branches: ["main", "slice-a", "slice-b", "slice-c", "slice-d"],
      lines: { main: ALL_ON, "slice-a": { merged: ["slice-d"], plansOf: ["slice-d"] } },
    };

    // Act
    const found = await valueOf(
      answersOf(
        has,
        askedOf("slice-b", "slice-gone"),
        askedOf("slice-c", "slice-gone"),
        askedOf("slice-d", "slice-a"),
      ),
    );

    // Assert
    expect(found).toStrictEqual(["on-main", "own-work", "on-started-on"]);
  });
});

describe("the commands run", () => {
  it("are three a hundred slices or one, and two more for another line they began on", async () => {
    // Arrange
    const names = Array.from({ length: 100 }, (_none, at) => `slice-${String(at)}`);
    const { runner, seen } = gitThatHas({ branches: ["main", "slice-a", ...names], lines: {} });
    const onMain = names.map((name) => askedOf(name, "main"));
    const onOther = names.map((name) => askedOf(name, "slice-a"));

    // Act
    await valueOf(branchesAt(runner)(TOP, onMain));
    const forOneLine = seen.length;
    await valueOf(branchesAt(runner)(TOP, [...onMain, ...onOther]));

    // Assert
    expect(forOneLine).toBe(3);
    expect(seen).toHaveLength(3 + 5);
  });

  it("are run where it's asked from, a folder below the top too", async () => {
    // Arrange
    const below = filePathSchema.parse("/repo/packages/dalbo");
    const { runner, seen } = gitThatHas({ branches: ["main", "slice-b"], lines: { main: ALL_ON } });

    // Act
    const found = await valueOf(branchesAt(runner)(below, [askedOf("slice-b", "main")]));

    // Assert
    expect(found).toStrictEqual(["on-main"]);
    expect(seen.map(({ cwd }) => cwd)).toStrictEqual([below, below, below]);
  });
});

describe("git failing, or not needed", () => {
  it.each(["for-each-ref --format", "for-each-ref --merged", "ls-tree"])(
    "fails in git's own words where %s fails, never taken for an answer",
    async (failing) => {
      // Act
      const asking = answersOf(
        { branches: ["main", "slice-b"], lines: { main: ALL_ON }, failing },
        askedOf("slice-b", "main"),
      );

      // Assert
      await expect(failureOf(asking)).resolves.toContain("bad config line 1");
    },
  );

  it("answers nothing where nothing's asked", async () => {
    // Act
    const found = await valueOf(answersOf({ branches: ["main"], lines: {} }));

    // Assert
    expect(found).toStrictEqual([]);
  });
});
