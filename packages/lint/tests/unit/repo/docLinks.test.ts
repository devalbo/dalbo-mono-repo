/** From bfg-mono-repo's tooling/scripts/tests/docs/docLinks.test.ts at 7ce6e0de0. */
import { expect, describe, it } from "vitest";
import { linkinatorArguments, markdownFiles } from "#src/docs/docLinks.ts";
import type { Command, Runner } from "#src/release/runner.ts";

/** Which files the link check reads, and how it asks linkinator (src/docs/docLinks.ts). */

/** A runner answering git's file list with `listed`, its exit code `status`. */
const gitAnswering =
  (status: number, listed: string, stderr: string): Runner =>
  () => ({ status, stdout: listed, stderr });

describe("the Markdown the link check reads, from git's list", () => {
  it("is what git knows, without dependencies, the imported copies or other files", () => {
    // Arrange
    const listed = [
      "README.md",
      "docs/plan.md",
      "docs/imported/old.md",
      "tooling/scripts/README.md",
      "tooling/scripts/node_modules/x/README.md",
      "tooling/scripts/src/x.ts",
      "fixtures/notes.md",
      "",
    ].join("\n");

    // Act
    const files = markdownFiles(gitAnswering(0, listed, ""));

    // Assert
    expect(files).toStrictEqual({
      kind: "listed",
      files: ["README.md", "docs/plan.md", "tooling/scripts/README.md"],
    });
  });
});

describe("the Markdown the link check reads, asked of git", () => {
  it("asks git for tracked files and new ones it doesn't ignore", () => {
    // Arrange
    const asked: Command[] = [];

    // Act
    markdownFiles((command) => {
      asked.push(command);
      return { status: 0, stdout: "", stderr: "" };
    });

    // Assert
    expect(asked).toStrictEqual([
      { program: "git", args: ["ls-files", "--cached", "--others", "--exclude-standard"] },
    ]);
  });

  it("gives git's own answer when it can't list them", () => {
    // Act
    const files = markdownFiles(gitAnswering(128, "", "fatal: not a git repository\n"));

    // Assert
    expect(files).toStrictEqual({
      kind: "unlisted",
      git: { status: 128, stdout: "", stderr: "fatal: not a git repository\n" },
    });
  });
});

describe("linkinatorArguments", () => {
  it("checks the files' links and anchors, skipping web URLs, localhost ones too, and the imported copies", () => {
    // Act
    const asked = linkinatorArguments(["README.md"]);

    // Assert
    expect(asked).toStrictEqual([
      "README.md",
      "--markdown",
      "--recurse",
      "--check-fragments",
      "--skip",
      String.raw`^https?://(?!127\.0\.0\.1:)`,
      "--skip",
      "/imported/",
    ]);
  });
});
