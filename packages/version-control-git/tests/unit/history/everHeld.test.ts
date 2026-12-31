import { commitSchema, filePathSchema, fileTextSchema } from "dalbo-facts";
import { everHeld } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";
import { commandsOf, ended, gitThat, printed } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** Whether a file has ever had some words, up to a commit (src/depths.ts). */

const HERE = filePathSchema.parse("/r/in");
const UP_TO = commitSchema.parse("1".repeat(40));
const ASKED: Parameters<ReturnType<typeof everHeld>>[1] = {
  upTo: UP_TO,
  path: filePathSchema.parse("lists/[a].json"),
  words: fileTextSchema.parse("2026-12-29T18:29:24.388Z"),
};

describe("whether a file has ever had some words", () => {
  it.each([
    ["has, where a commit put them in or took them out", `${UP_TO}\n`, true],
    ["hasn't, where none did", "", false],
  ])("%s", async (_what, said, held) => {
    // Arrange
    const { runner } = gitThat(() => printed(said));

    // Act, Assert
    await expect(valueOf(everHeld(runner)(HERE, ASKED))).resolves.toBe(held);
  });

  it("is asked of every side of a merge and the first commit, the file's name as it's written", async () => {
    // Arrange
    const git = gitThat(() => printed(""));

    // Act
    await valueOf(everHeld(git.runner)(HERE, ASKED));

    // Assert
    expect(commandsOf(git)).toStrictEqual([
      `--no-replace-objects -c log.showRoot=true log -s --format=%H --no-show-signature --full-history --diff-merges=separate --no-follow --no-renames --no-relative --no-ext-diff --no-textconv -S2026-12-29T18:29:24.388Z ${UP_TO} -- :(top,literal)lists/[a].json`,
    ]);
  });

  it("fails where git couldn't look, and never that it hasn't", async () => {
    // Arrange
    const { runner } = gitThat(() => ended(128, "fatal: bad object"));

    // Act, Assert
    await expect(failureOf(everHeld(runner)(HERE, ASKED))).resolves.toContain("fatal: bad object");
  });
});
