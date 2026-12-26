import { PROGRAM_LIMIT_MS, tempFolder } from "dalbo-vitest-preset";
import { describe, expect, it, vi } from "vitest";
import { type FolderPath, folderPathSchema } from "#src/node/places.ts";
import { rowsOf } from "#tests/helpers/cases/acting.ts";
import { madeUpRepo, VITEST } from "#tests/helpers/cases/madeUpRepo.ts";
import { started } from "#tests/helpers/cases/realSuites.ts";

/** cl-rp1's cases 10 and 13 of slice-031h1, marked P: real suites of two worktrees, and the one usual time they share. */

vi.setConfig({ testTimeout: PROGRAM_LIMIT_MS });

const aHome = () => folderPathSchema.parse(tempFolder("shared-cases-"));
/** A whole run of a worktree's suite, as moon starts it. */
const wholeRunIn = (home: FolderPath, { made }: ReturnType<typeof madeUpRepo>) =>
  started(home, made, [process.execPath, VITEST, "run"]);
const KEPT = "select workspace, package, tests, seconds from usual_times";
const ASKED = "select usualSeconds from suites order by asked";

describe("10: a time kept by one worktree", () => {
  it("is what another asks by, that has never run the suite", async () => {
    // Arrange
    const [home, first, second] = [aHome(), madeUpRepo(), madeUpRepo()];
    const exit = await wholeRunIn(home, first).ended;
    const kept = rowsOf(home, KEPT);

    // Act
    const exitOfSecond = await wholeRunIn(home, second).ended;

    // Assert
    expect([exit, exitOfSecond]).toEqual([0, 0]);
    expect(kept).toMatchObject([{ workspace: "small", package: "made", tests: "unit" }]);
    expect(rowsOf(home, ASKED)).toEqual([
      { usualSeconds: null },
      { usualSeconds: kept[0]?.["seconds"] },
    ]);
  });
});

describe("13: whole runs of one suite that end together", () => {
  it("keep one time between them, and each passes", async () => {
    // Arrange
    const [home, worktrees] = [aHome(), [madeUpRepo(), madeUpRepo()]];

    // Act
    const exits = await Promise.all(worktrees.map((worktree) => wholeRunIn(home, worktree).ended));

    // Assert
    expect(exits).toEqual([0, 0]);
    expect(rowsOf(home, KEPT)).toHaveLength(1);
  });
});
