import { filePathSchema } from "dalbo-facts";
import {
  type ChangedFile,
  type changedFileSchema,
  checkpointPathSchema,
  checkpointSubjectSchema,
  stagedTreeSchema,
} from "dalbo-version-control";
import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { gitCheckpoints } from "dalbo-version-control-git";
import { commandsOf, ended, endedWith, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** slice-033b, case 25: each git command a checkpoint runs, over scripted answers, each exit it can give. */

const TOP = filePathSchema.parse("/records");
const TREE = "a".repeat(40);
const COMMIT = "b".repeat(40);
const STATUS =
  "--no-optional-locks status --porcelain=v2 --branch -z --no-renames --untracked-files=all --ignore-submodules=none";
const ADD = "--literal-pathspecs add --pathspec-from-file=- --pathspec-file-nul";
const MERGE = "rev-parse --quiet --verify MERGE_HEAD";
const COMMITS = "commit --quiet --message=records: a line";
const RESET = "reset --quiet";
const BUSY = ended(128, "fatal: Unable to create '/records/.git/index.lock': File exists.");
const SUBJECT = checkpointSubjectSchema.parse("records: a line");
const STAGED = stagedTreeSchema.parse(TREE);

const changed = (...names: readonly z.input<typeof changedFileSchema>[]) =>
  printed(["# branch.head records", ...names.map((name) => `? ${name}`), ""].join("\0"));
const paths = (...names: readonly z.input<typeof checkpointPathSchema>[]) =>
  names.map((name) => checkpointPathSchema.parse(name));
const all = () => true;
const butOne = (name: ChangedFile) => name !== "docs/not.md";

/** A checkpoint's git, answering so, and what it's asked. */
const git = (script: Parameters<typeof scripted>[0]) => {
  const { runner, seen } = scripted(script);
  return { checkpoints: gitCheckpoints(runner), seen };
};

describe("the records' state", () => {
  it.each([
    [printed(COMMIT), true],
    [ended(1, ""), false],
  ])("has a merge under way by MERGE_HEAD's end, %#", async (end, merging) => {
    // Arrange
    const { checkpoints, seen } = git({ [STATUS]: changed("a.md"), [MERGE]: end });

    // Act
    const state = await valueOf(checkpoints.state(TOP));

    // Assert
    expect(state).toStrictEqual({ branch: "records", merging, staged: [] });
    expect(seen.map(({ cwd }) => cwd)).toStrictEqual([TOP, TOP]);
  });

  it.each([
    [{ [STATUS]: changed(), [MERGE]: ended(128, "fatal: no repo\n") }, "rev-parse"],
    [{ [STATUS]: ended(128, "fatal: no repo") }, "status"],
  ])("fails in git's own words for any other end, %#", async (script, command) => {
    // Act
    const asking = git(script).checkpoints.state(TOP);

    // Assert
    await expect(failureOf(asking)).resolves.toContain(
      `git ${command} failed (exit 128): fatal: no repo`,
    );
  });

  it("gives the paths that have changed", async () => {
    // Arrange
    const { checkpoints } = git({ [STATUS]: changed("docs/a.md", "b.md") });

    // Act
    const found = await valueOf(checkpoints.changed(TOP, paths("docs", "c.md")));

    // Assert
    expect(found).toStrictEqual(["docs"]);
  });
});

describe("a staging", () => {
  it("adds the exact names, a NUL after each, odd ones as they are, and gives the tree and the count", async () => {
    // Arrange
    const odd = ["docs/a\nb.md", "docs/:x y.md", "docs/a\u2028b.md"];
    const { checkpoints, seen } = git({
      [STATUS]: changed(...odd, "docs/not.md", "e.md"),
      [ADD]: printed(""),
      "write-tree": printed(`${TREE}\n`),
    });

    // Act
    const staged = await valueOf(checkpoints.stage(TOP, paths("docs"), butOne));

    // Assert
    expect(staged).toStrictEqual({ is: "staged", tree: TREE, files: 3 });
    expect(commandsOf({ seen })).toStrictEqual([STATUS, ADD, "write-tree"]);
    expect(seen[1]?.input?.split("\0").toSorted()).toStrictEqual(["", ...odd].toSorted());
  });

  it("is nothing, and runs no add, with nothing picked though another file changed", async () => {
    // Arrange
    const { checkpoints, seen } = git({ [STATUS]: changed("e.md") });

    // Act
    const staged = await valueOf(checkpoints.stage(TOP, paths("docs"), all));

    // Assert
    expect(staged).toStrictEqual({ is: "nothing" });
    expect(commandsOf({ seen })).toStrictEqual([STATUS]);
  });
});

describe("a staging git can't do", () => {
  const ONE = { [STATUS]: changed("e.md"), [ADD]: printed("") };

  it("is busy at the add, with nothing staged to take out", async () => {
    // Arrange
    const { checkpoints, seen } = git({ ...ONE, [ADD]: BUSY });

    // Act
    const staged = await valueOf(checkpoints.stage(TOP, paths("e.md"), all));

    // Assert
    expect(staged).toStrictEqual({ is: "busy", stillStaged: false });
    expect(commandsOf({ seen })).not.toContain(RESET);
  });

  it.each([
    [printed(""), false],
    [BUSY, true],
  ])("is busy at the tree: what's staged taken out, tried once, %#", async (reset, stillStaged) => {
    // Arrange
    const { checkpoints, seen } = git({ ...ONE, "write-tree": BUSY, [RESET]: reset });

    // Act
    const staged = await valueOf(checkpoints.stage(TOP, paths("e.md"), all));

    // Assert
    expect(staged).toStrictEqual({ is: "busy", stillStaged });
    expect(commandsOf({ seen }).filter((command) => command === RESET)).toHaveLength(1);
  });

  it("fails in git's words for an add that fails otherwise", async () => {
    // Arrange
    const words = "fatal: pathspec 'e.md' did not match any files";
    const { checkpoints } = git({ ...ONE, [ADD]: ended(128, words) });

    // Act
    const staging = checkpoints.stage(TOP, paths("e.md"), all);

    // Assert
    await expect(failureOf(staging)).resolves.toContain(`git add failed (exit 128): ${words}`);
  });
});

const DONE = { "write-tree": printed(`${TREE}\n`), "rev-parse HEAD": printed(`${COMMIT}\n`) };

describe("a commit of what was staged", () => {
  it("is made with no path, and gives its hash", async () => {
    // Arrange
    const { checkpoints, seen } = git({ ...DONE, [COMMITS]: printed("") });

    // Act
    const made = await valueOf(checkpoints.commit(TOP, SUBJECT, STAGED));

    // Assert
    expect(made).toStrictEqual({ is: "committed", commit: COMMIT });
    expect(commandsOf({ seen })).toStrictEqual(["write-tree", COMMITS, "rev-parse HEAD"]);
  });

  it("isn't made when what's staged is another tree", async () => {
    // Arrange
    const { checkpoints, seen } = git({ "write-tree": printed(`${"c".repeat(40)}\n`) });

    // Act
    const made = await valueOf(checkpoints.commit(TOP, SUBJECT, STAGED));

    // Assert
    expect(made).toStrictEqual({ is: "changed" });
    expect(commandsOf({ seen })).toStrictEqual(["write-tree"]);
  });
});

describe("a commit git can't make", () => {
  it.each([
    ["the tree", { "write-tree": BUSY }],
    ["the commit", { ...DONE, [COMMITS]: BUSY }],
  ])("is busy at %s", async (_at, script) => {
    // Act
    const made = await valueOf(git(script).checkpoints.commit(TOP, SUBJECT, STAGED));

    // Assert
    expect(made).toStrictEqual({ is: "busy" });
  });

  it.each([
    [endedWith(1, "said on stdout\n", "one\ntwo\n"), "one\ntwo"],
    [endedWith(1, "said on stdout\n", ""), "said on stdout"],
  ])("is refused in git's words, stdout's with none on stderr, %#", async (refused, words) => {
    // Arrange
    const { checkpoints } = git({ ...DONE, [COMMITS]: refused });

    // Act
    const made = await valueOf(checkpoints.commit(TOP, SUBJECT, STAGED));

    // Assert
    expect(made).toStrictEqual({ is: "refused", words });
  });
});

describe("what's staged, taken out", () => {
  it.each([
    [printed(""), "unstaged"],
    [BUSY, "busy"],
  ])("is told by git's end, %#", async (end, is) => {
    // Act
    const unstaged = await valueOf(git({ [RESET]: end }).checkpoints.unstage(TOP));

    // Assert
    expect(unstaged).toBe(is);
  });

  it("fails for any other end", async () => {
    // Act
    const unstaging = git({ [RESET]: ended(1, "no") }).checkpoints.unstage(TOP);

    // Assert
    await expect(failureOf(unstaging)).resolves.toContain("git reset failed (exit 1): no");
  });
});
