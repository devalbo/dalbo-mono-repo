/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/command.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parsedJson } from "#src/parts.ts";
import { codeSmellsRun, USAGE } from "#src/ratchets/codeSmells/command.ts";
import { folderWith } from "#tests/folderWith.ts";
import { failed, ok, programs } from "#tests/programs.ts";
/** code-smells over a folder, git and oxlint stood in (src/ratchets/codeSmells/command.ts). */

const OXLINT = fileURLToPath(new URL("../../../node_modules/.bin/oxlint", import.meta.url));

const FILES = ["p/package.json", "p/src/a.ts", "tooling/code-smells.approved.json"];

/** A package with one file, and the list allowing it one `let`. */
const REPO = {
  "p/package.json": "{}",
  "p/src/a.ts": "let a = 1;\n",
  "tooling/code-smells.approved.json": JSON.stringify({
    approval: "the user",
    thresholds: [{ package: "p", part: "src", smell: "let", most: 1 }],
  }),
};

/** oxlint's report of the one `let`. */
const REPORT = JSON.stringify({
  diagnostics: [
    {
      code: "code-smells(let)",
      message: "a let",
      filename: "p/src/a.ts",
      labels: [{ span: { line: 1 } }],
    },
  ],
});

/** git listing the files, and oxlint answering `answer`. */
const stoodIn = (answer: ReturnType<typeof ok>) =>
  programs([
    ["git ls-files", ok(`${FILES.join("\n")}\n`)],
    ["git rev-parse --show-prefix", ok("\n")],
    [OXLINT, answer],
  ]);

describe("codeSmellsRun, reading", () => {
  it("counts what oxlint finds, with the plugin's rules alone, against the list", () => {
    // Arrange
    const root = folderWith(REPO);
    const { runIn, asked } = stoodIn(ok(REPORT));

    // Act
    const report = codeSmellsRun([], root, runIn);

    // Assert
    expect(report).toStrictEqual({
      passed: true,
      lines: ["code-smells ✓: 1 site, each count within its threshold"],
    });
    expect(asked.at(-1)).toMatch(
      /^\S+\/oxlint -c \S+\/tooling\/code-smells\.oxlintrc\.json --disable-nested-config --format json \.$/u,
    );
  });

  it("gives the rows at today's counts, with --today", () => {
    // Arrange
    const root = folderWith(REPO);

    // Act
    const report = codeSmellsRun(["--today", root], "/elsewhere", stoodIn(ok(REPORT)).runIn);

    // Assert
    expect({ passed: report.passed, rows: parsedJson(report.lines.join("\n")) }).toStrictEqual({
      passed: true,
      rows: [{ package: "p", part: "src", smell: "let", most: 1 }],
    });
  });
});

describe("codeSmellsRun, refusing", () => {
  it.each([[["a", "b"]], [["--today", "a", "b"]], [["--write"]]])(
    "says how it's run, given %j",
    (argv) => {
      // Act
      const report = codeSmellsRun(argv, "/repo", programs([]).runIn);

      // Assert
      expect(report).toStrictEqual({ passed: false, lines: [USAGE] });
    },
  );

  it("says when git can't list the files", () => {
    // Act
    const report = codeSmellsRun([], "/repo", programs([["git", failed("no repo")]]).runIn);

    // Assert
    expect(report).toStrictEqual({ passed: false, lines: ["✗ git couldn't list /repo's files"] });
  });

  it("says when oxlint gives no report", () => {
    // Arrange
    const root = folderWith(REPO);

    // Act
    const report = codeSmellsRun([], root, stoodIn(failed("plugin failed to load")).runIn);

    // Assert
    expect(report).toStrictEqual({
      passed: false,
      lines: ["✗ oxlint gave no report: plugin failed to load"],
    });
  });

  it("names a missing list", () => {
    // Arrange
    const root = folderWith({ "p/package.json": "{}", "p/src/a.ts": "" });

    // Act
    const report = codeSmellsRun([], root, stoodIn(ok(REPORT)).runIn);

    // Assert
    expect(report.lines).toStrictEqual([`✗ ${root}/tooling/code-smells.approved.json: not found`]);
  });
});
