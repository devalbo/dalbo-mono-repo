import { branchNameSchema, filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { startLooks } from "dalbo-version-control-git";
import { ended, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** What `slice start --in` asks git first (slice-044, Design 6): what's there of a start, and where git fails, never an answer. */

const TOP = filePathSchema.parse("/repo");
const MAIN = branchNameSchema.parse("main");
const BRANCH = branchNameSchema.parse("slice-001-x");
const [ONE, TWO, THREE] = ["1", "2", "3"].map((digit) => digit.repeat(40));
const BLOB = "b".repeat(40);
const THERE = "--no-replace-objects rev-parse --verify --quiet refs/heads/slice-001-x";
const LINE = "--no-replace-objects rev-list --first-parent refs/heads/main";
const OWN = "--no-replace-objects rev-list --first-parent refs/heads/slice-001-x";
const DIFF =
  "--no-replace-objects diff-tree -r -z --no-abbrev --no-commit-id --ignore-submodules=none";
const OTHERS = `${DIFF} --name-only --diff-filter=a ${String(ONE)} ${String(TWO)}`;
const ADDED = `${DIFF} --diff-filter=A ${String(ONE)} ${String(TWO)}`;

/** A commit alone, as git prints one. */
const alone = (commit: typeof ONE) => printed(`${String(commit)}\n`);

/** What's found of the start's branch, by a git that answers so. */
const branchBy = (script: Parameters<typeof scripted>[0]) =>
  startLooks(scripted(script).runner).branchHas(TOP, BRANCH, MAIN);

describe("whether a start's branch is there", () => {
  it("is no, where git says so", async () => {
    // Act
    const has = await valueOf(branchBy({ [THERE]: ended(1, "") }));

    // Assert
    expect(has).toStrictEqual({ is: "not-there" });
  });

  it("fails, in git's words, where git failed: never taken for no", async () => {
    // Act
    const asked = branchBy({ [THERE]: ended(128, "fatal: not a git repository") });

    // Assert
    await expect(failureOf(asked)).resolves.toContain("not a git repository");
  });
});

describe("what a start's branch has of its own", () => {
  it("is nothing, at a commit on the line", async () => {
    // Act
    const has = await valueOf(
      branchBy({ [THERE]: alone(TWO), [LINE]: alone(ONE), [OWN]: alone(ONE) }),
    );

    // Assert
    expect(has).toStrictEqual({ is: "nothing", from: ONE });
  });

  it("is one commit that only adds files, each with its hash", async () => {
    // Act
    const has = await valueOf(
      branchBy({
        [THERE]: alone(TWO),
        [LINE]: alone(ONE),
        [OWN]: printed(`${String(TWO)}\n${String(ONE)}\n`),
        [OTHERS]: printed(""),
        [ADDED]: printed(`:000000 100644 ${"0".repeat(40)} ${BLOB} A\0plan.md\0`),
      }),
    );

    // Assert
    expect(has).toStrictEqual({
      is: "one-commit",
      from: ONE,
      files: [{ path: "plan.md", blob: BLOB }],
    });
  });

  it.each([
    ["a commit that changes a file", `${String(TWO)}\n${String(ONE)}\n`],
    ["two commits", `${String(THREE)}\n${String(TWO)}\n${String(ONE)}\n`],
    ["none of the line's", `${String(TWO)}\n`],
  ])("is more, with %s", async (_what, own) => {
    // Act
    const has = await valueOf(
      branchBy({
        [THERE]: alone(TWO),
        [LINE]: alone(ONE),
        [OWN]: printed(own),
        [OTHERS]: printed("changed.md\0"),
      }),
    );

    // Assert
    expect(has).toStrictEqual({ is: "more" });
  });
});

describe("git's folders", () => {
  const LIST = "worktree list --porcelain -z";
  const none = { head: null, branch: null, mark: null };

  it("are read, the first the main one, each with its branch and its mark where it has them", async () => {
    // Arrange
    const first = `worktree /repo\0HEAD ${String(ONE)}\0branch refs/heads/main\0\0`;
    const second = `worktree /repo-two\0HEAD ${String(TWO)}\0detached\0locked for a start\0\0`;
    const { runner } = scripted({ [LIST]: printed(first + second) });

    // Act
    const trees = await valueOf(startLooks(runner).worktrees(TOP));

    // Assert
    expect(trees).toStrictEqual([
      { folder: "/repo", head: ONE, branch: "main", mark: null, main: true },
      { ...none, folder: "/repo-two", head: TWO, mark: "for a start", main: false },
    ]);
  });

  it("are read where the first is a repo with no checkout", async () => {
    // Arrange
    const { runner } = scripted({ [LIST]: printed("worktree /repo.git\0bare\0\0") });

    // Act
    const trees = await valueOf(startLooks(runner).worktrees(TOP));

    // Assert
    expect(trees).toStrictEqual([{ ...none, folder: "/repo.git", main: true }]);
  });
});
