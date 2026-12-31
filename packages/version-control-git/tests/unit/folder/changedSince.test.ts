import { commitSchema, filePathSchema } from "dalbo-facts";
import { gitChangedSince } from "dalbo-version-control-git";
import { describe, expect, it } from "vitest";
import { ended, gitThat, printed } from "#tests/helpers/scriptedGit.ts";
import { failureOf, valueOf } from "dalbo-version-control/shared-test";

/** What has changed since a commit, from what git 2.50.1 prints of it (src/folder/changedSince.ts). */

const HERE = filePathSchema.parse("/r");
const SINCE = commitSchema.parse("1".repeat(40));
type Text = Parameters<typeof printed>[0];

/** What git names: each file's letter and name. */
const named = (...files: readonly Text[]): Text =>
  files
    .map((file) => `:100644 100644 1111111 0000000 ${file.slice(0, 1)}\0${file.slice(2)}\0`)
    .join("");
/** A file's heading and its hunks. */
const patched = (name: Text, ...hunks: readonly Text[]): Text =>
  [`diff --git a/${name} b/${name}`, "index 1111111..2222222 100644", ...hunks, ""].join("\n");

const since = (diff: Text, others: Text) => {
  const git = gitThat(({ command }) => printed(command.includes(" diff ") ? diff : others));
  return { found: gitChangedSince(git.runner)(HERE, SINCE), git };
};

describe("what has changed since a commit", () => {
  it("is each line that's new, and those beside one taken out", async () => {
    // Arrange
    const hunks = [
      "@@ -3 +3 @@ a word",
      "-three",
      "+3",
      "@@ -7 +6,0 @@",
      "-7",
      "@@ -9,0 +9,2 @@",
      "+a",
      "+b",
    ];

    // Act
    const { found } = since(`${named("M ten.txt")}\0${patched("ten.txt", ...hunks)}`, "");

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([
      { path: "ten.txt", lines: [3, 6, 7, 9, 10] },
    ]);
  });

  it("is line 1 alone where all of a file's lines were taken out", async () => {
    // Act
    const { found } = since(`${named("M a.txt")}\0${patched("a.txt", "@@ -1 +0,0 @@", "-x")}`, "");

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([{ path: "a.txt", lines: [1] }]);
  });
});

describe("a file's own lines", () => {
  it("are never taken for a heading or a hunk", async () => {
    // Arrange
    const hunks = [
      "@@ -1,2 +1,2 @@",
      "-diff --git a/b b/b",
      "-@@ -9 +9 @@",
      String.raw`\ No newline at end of file`,
      "+@@ -8 +8 @@",
      "+x",
    ];

    // Act
    const { found } = since(
      `${named("M a", "M b")}\0${patched("a", ...hunks)}${patched("b", "@@ -4 +4 @@", "-x", "+y")}`,
      "",
    );

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([
      { path: "a", lines: [1, 2] },
      { path: "b", lines: [4] },
    ]);
  });
});

describe("a file whose lines aren't told", () => {
  it.each([
    ["one that's new since", "A new.txt", ["@@ -0,0 +1 @@", "+x"], "all"],
    ["one that's gone", "D gone.txt", ["@@ -1 +0,0 @@", "-x"], "gone"],
    ["a picture", "M picture.bin", ["Binary files a/picture.bin and b/picture.bin differ"], "all"],
    ["one that's a link now", "T link", ["@@ -0,0 +1 @@", "+x"], "all"],
  ])("is said whole: %s", async (_why, file, hunks, lines) => {
    // Arrange
    const path = file.slice(2);

    // Act
    const { found } = since(`${named(file)}\0${patched(path, ...hunks)}`, "");

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([{ path, lines }]);
  });

  it("is a new one, and one no longer kept that's still in the folder", async () => {
    // Act
    const { found } = since(
      `${named("D kept-out.txt")}\0${patched("kept-out.txt")}`,
      "kept-out.txt\0in/new.txt\0",
    );

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([
      { path: "kept-out.txt", lines: "all" },
      { path: "in/new.txt", lines: "all" },
    ]);
  });
});

describe("a file git names and shows no patch for", () => {
  it("hasn't changed: it was only written again with the same words", async () => {
    // Act
    const { found } = since(`${named("M same.txt")}\0`, "");

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([]);
  });
});

describe("a name that git writes in quotes", () => {
  it("is found by it, each character as git writes it", async () => {
    // Arrange
    const name = 'odd\t\u0001\u007F\\é\u0085"q';
    const written = String.raw`odd\t\001\177\\é${"\u0085"}\"q`;
    const patch = `diff --git "a/${written}" "b/${written}"\n@@ -2 +2 @@\n-x\n+y\n`;

    // Act
    const { found } = since(`${named(`M ${name}`)}\0${patch}`, "");

    // Assert
    await expect(valueOf(found)).resolves.toStrictEqual([{ path: name, lines: [2] }]);
  });
});

/** A git that fails at the one command with `words` in it. */
const failingAt = (words: Text) =>
  gitThat(({ command }) =>
    command.includes(words) ? ended(128, "fatal: index file corrupt") : printed(""),
  );

describe("asking what has changed", () => {
  it("writes nothing of git's own, and goes by no setting of a person's", async () => {
    // Arrange
    const { found, git } = since("", "");

    // Act
    await found;

    // Assert
    expect(git.seen.map(({ command }) => command)).toStrictEqual([
      `--no-replace-objects --no-optional-locks -c diff.autoRefreshIndex=false -c core.quotepath=off diff --patch-with-raw -z --unified=0 --inter-hunk-context=0 --no-color --no-ext-diff --no-textconv --no-renames --no-relative --ignore-submodules=none --submodule=short --src-prefix=a/ --dst-prefix=b/ ${SINCE} --`,
      "--no-replace-objects --no-optional-locks ls-files -z --others --exclude-standard --full-name -- :(top)",
    ]);
  });

  it.each([" diff ", " ls-files "])(
    "throws git's own words where git%sfailed, and never says none",
    async (failing) => {
      // Arrange
      const { runner } = failingAt(failing);

      // Act, Assert
      await expect(failureOf(gitChangedSince(runner)(HERE, SINCE))).resolves.toContain(
        "fatal: index file corrupt",
      );
    },
  );
});
