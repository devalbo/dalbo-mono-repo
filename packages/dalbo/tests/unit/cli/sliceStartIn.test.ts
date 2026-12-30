import { describe, expect, it } from "vitest";
import { printStartedIn } from "#src/cli/slicePrint.ts";
import { branchNameSchema, type Commit } from "dalbo-facts";
import {
  BRANCH,
  byIn,
  FOLDER,
  INSTALL,
  PART,
  purposeIn,
  START,
  withPart,
  world,
  type World,
} from "#tests/helpers/git/startGit/bothWays.ts";
import { path } from "#tests/helpers/fakeContext.ts";
import { id, WRITE } from "#tests/helpers/sliceCommands.ts";

/** What a start by `--in` says (slice-044): how far it got, and what its builder does first. */

/** What's said of a start by `--in`, and how the command ends. */
const said = (
  at: World,
  result: Awaited<ReturnType<typeof byIn>>,
  slice: ReturnType<typeof id>,
  { install, purpose }: Partial<Parameters<typeof printStartedIn>[3]>,
) => {
  const before = at.printed.length;
  const given = {
    install: install === undefined ? INSTALL : install,
    purpose: purpose ?? null,
  };
  const code = result.success ? printStartedIn(at.ctx, slice, result.data, given) : null;
  return { code, printed: at.printed.slice(before) };
};

const MAIN = branchNameSchema.parse("main");

/** The last lines of a start from `main` at `from`. */
const mergeFirst = (from: Commit | undefined) =>
  `dalbo: it's in ${FOLDER}, on branch ${BRANCH}, from main at ${String(from)}\n  before the first line of code: git merge main`;

describe("what a start by --in says", () => {
  it("gives each row, where the slice starts, and what comes first, last", async () => {
    // Arrange
    const at = await world({});
    const main = at.git.branches.get(MAIN);

    // Act
    const by = await byIn(at, START, {});
    const { code, printed } = said(at, by, id("slice-001"), {});

    // Assert
    expect(code).toBe(0);
    expect(printed).toStrictEqual([
      expect.stringMatching(/^dalbo: slice-001 sliceStartedOnBranch /u),
      expect.stringMatching(/^dalbo: slice-001 sliceStateSet /u),
      `dalbo: slice-001 starts on ${BRANCH}, from main, with docs/dalbo/plans/${BRANCH}.md`,
      expect.stringMatching(/^dalbo: slice-001 set /u),
      mergeFirst(main),
    ]);
  });

  it("names a purpose subslice's parent's branch to merge", async () => {
    // Arrange
    const at = await withPart();

    // Act
    const purpose = await purposeIn(at, PART, path(`${FOLDER}-part`), WRITE);
    const { printed } = said(at, purpose, PART, {
      purpose: "verification",
    });

    // Assert
    expect(printed).toContainEqual(expect.stringContaining("no plan: it writes verification.md"));
    expect(printed.at(-1)).toContain(`before the first line of code: git merge ${BRANCH}`);
  });
});

describe("what a start by --in says of the install", () => {
  it("says none was run, where the workspace has none set", async () => {
    // Arrange
    const at = await world({});

    // Act
    const by = await byIn(at, START, { install: null });
    const { code, printed } = said(at, by, id("slice-001"), {
      install: null,
    });

    // Assert
    expect(code).toBe(0);
    expect(printed[0]).toBe(
      "dalbo: no install was run: this workspace has none set, as pnpm dalbo config sliceStart.install shows",
    );
  });
});

describe("what a start by --in says, stopped", () => {
  it("gives the step, the program's words and how to go on; then what was kept, and the commit it began at", async () => {
    // Arrange
    const at = await world({});
    const began = at.git.branches.get(MAIN);
    at.git.failAt("git", "add");

    // Act
    const by = await byIn(at, START, {});
    const stopped = said(at, by, id("slice-001"), {});
    at.git.grow(MAIN, new Map());
    const next = await byIn(at, START, {});
    const again = said(at, next, id("slice-001"), {});

    // Assert
    expect(stopped.code).toBe(2);
    expect(stopped.printed).toStrictEqual([
      `dalbo: slice-001's start stopped at add-plan: stopped here\n  what was made stays, in ${FOLDER}: run this again as typed, and it goes on from there`,
    ]);
    expect(again.printed[0]).toMatch(/^dalbo: done by an earlier try, and kept: folder, .*branch/u);
    expect(again.printed.at(-1)).toBe(mergeFirst(began));
  });
});
