import { existsSync, readFileSync } from "node:fs";
import { dirname } from "node:path";
import { filePathSchema, fileTextSchema } from "dalbo-facts";
import { gitConflicts } from "dalbo-version-control-git/node";
import { describe, expect, it } from "vitest";
import { commandsOf, endedWith, gitThat, printed, scripted } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** Three texts merged by line, and a file said to be settled (src/conflicts/mergedByLine.ts). git's own merging is the suite's to try. */

const HERE = filePathSchema.parse("/r/in");
const TEXTS = {
  base: fileTextSchema.parse("was 🐿️\n"),
  ours: fileTextSchema.parse("us"),
  theirs: fileTextSchema.parse(""),
};

/** The files a command ends with. */
const filesOf = (command: ReturnType<typeof commandsOf>[number] | undefined) =>
  (command ?? "").split(" ").slice(-3);

/** Merges the texts by a git that ends with `code`; and what it was asked, where, and what its three files had in them. */
const merged = (code: Parameters<typeof endedWith>[0]) => {
  const read: ReturnType<typeof String.raw>[] = [];
  const git = gitThat(({ command }) => {
    read.push(...filesOf(command).map((file) => readFileSync(file, "utf8")));
    return endedWith(code, "the text\n", code > 127 ? "error: Cannot merge binary files" : "");
  });
  return { found: gitConflicts(git.runner).mergedByLine(HERE, TEXTS), git, read };
};

describe("three texts merged by line", () => {
  it.each([
    [0, "settled"],
    [1, "still-in-conflict"],
    [127, "still-in-conflict"],
  ])("are, where git ends %i, %s", async (code, is) => {
    // Act, Assert
    await expect(valueOf(merged(code).found)).resolves.toStrictEqual({ is, text: "the text\n" });
  });

  it("are given to git as files, ours first, in the folder asked of, and named as a stopped merge's are", async () => {
    // Arrange
    const { found, git, read } = merged(0);

    // Act
    await found;

    // Assert
    expect(read).toStrictEqual(["us", "was 🐿️\n", ""]);
    expect(git.seen.map(({ cwd }) => cwd)).toStrictEqual([HERE]);
    expect(commandsOf(git)).toStrictEqual([
      expect.stringMatching(/^merge-file -p -L HEAD -L before -L MERGE_HEAD \S+ \S+ \S+$/u),
    ]);
  });

  it.each([0, 255])("leave no file behind, where git ends %i", async (code) => {
    // Arrange
    const { found, git } = merged(code);

    // Act
    await Promise.allSettled([found]);

    // Assert
    const [first = ""] = filesOf(commandsOf(git)[0]);
    expect(first).toMatch(/ours$/u);
    expect(existsSync(dirname(first))).toBe(false);
  });

  it("fail where git couldn't merge them, and never a conflict", async () => {
    // Act, Assert
    await expect(failureOf(merged(255).found)).resolves.toContain(
      "(exit 255): error: Cannot merge binary files",
    );
  });
});

describe("a file said to be settled", () => {
  it("is taken as it's written, from the top", async () => {
    // Arrange
    const git = scripted({ "add -- :(top,literal)a/[id].ts": printed("") });

    // Act
    await valueOf(gitConflicts(git.runner).settled(HERE, filePathSchema.parse("a/[id].ts")));

    // Assert
    expect(commandsOf(git)).toHaveLength(1);
  });
});
