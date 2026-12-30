import { describe, expect, it } from "vitest";
import { nakedTypesRun, USAGE } from "#src/nakedTypes/command.ts";
import { type LintAt, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import type { FolderPath, RepoPath } from "#src/report.ts";
import { fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import { type Keeps, keptNowhere, type Words } from "#tests/helpers/written.ts";
import { listText } from "./asked.ts";

/** naked-types over a repo, git, the files and the lint stood in (src/nakedTypes/command.ts; slice-038b). */

const A = "packages/a/src/a.ts";
const LIST = "naked-types.approved.json";
const REPO = {
  [LIST]: listText([[A, 1]], []),
  [A]: "",
  "packages/a/tests/unit/a.test.ts": "",
  "packages/a/vitest.config.ts": "",
  "packages/a/src/b.tsx": "",
  "packages/a/src/c.mts": "",
  "oxlint.config.ts": "",
  // None of these is held.
  "packages/a/src/plugin.js": "",
  "packages/a/README.md": "",
  "archive/dalbo/src/a.ts": "",
  "docs/checks/a.ts": "",
};
const HELD = Object.keys(REPO).filter((file) => /^(?:packages.*|oxlint[^/]*)\.m?tsx?$/u.test(file));

const finding = (file: Words) => ({
  message: "a naked string: give it its brand",
  code: "brands(no-naked-types)",
  filename: file,
  labels: [{ span: { line: 1, column: 15 } }],
});
interface Asked {
  readonly root: FolderPath;
  readonly files: readonly RepoPath[];
}
/** A lint that reads every file it's asked, and finds one naked type in each of `found`. */
const lintFinding =
  (found: readonly Words[], asked: Keeps<Asked>): LintAt =>
  (root, files) => {
    asked.push({ root, files });
    return lintOutputSchema.parse(
      JSON.stringify({
        diagnostics: found.map((file) => finding(file)),
        number_of_files: files.length,
        number_of_rules: 1,
      }),
    );
  };
const run = (files: Parameters<typeof fakePorts>[0], lint: ReturnType<typeof lintFinding>) =>
  nakedTypesRun([], fakePortsAt(fakePorts(files, "git lists them"), keptNowhere()), lint);

const silent: LintAt = () => lintOutputSchema.parse("");
const never: LintAt = () => {
  throw new Error("the lint was asked");
};

describe("naked-types, over a repo", () => {
  it("asks the lint of every package's TypeScript and the root's, at the root given, and no other's", async () => {
    // Arrange
    const roots: FolderPath[] = [];
    const asked: Asked[] = [];

    // Act
    const report = await nakedTypesRun(
      ["/a/repo"],
      fakePortsAt(fakePorts(REPO, "git lists them"), roots),
      lintFinding([A], asked),
    );

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [{ of: "string", in: A, many: 1, needsApproval: true }],
      lines: ["naked-types ✓: 6 files, none with a naked type but the 1 listed, 1 in all"],
    });
    expect(HELD).toHaveLength(6);
    expect({ roots, asked }).toStrictEqual({
      roots: ["/a/repo"],
      asked: [{ root: "/a/repo", files: HELD }],
    });
  });

  it("fails a file that isn't listed, the working folder's where no root is given", async () => {
    // Act
    const report = await run(REPO, lintFinding([A, "packages/a/src/c.mts"], keptNowhere()));

    // Assert
    expect(report.exit).toBe(1);
    expect(report.lines).toStrictEqual([
      `✗ packages/a/src/c.mts:1:15: a naked string: give it a brand (the style guide's "Every string is branded")`,
      "naked-types ✗: 1 refusal, of 6 files",
    ]);
  });
});

describe("naked-types, where the lint didn't look", () => {
  it("fails where the lint can't be believed, whatever the list says", async () => {
    // Act, Assert
    await expect(run(REPO, silent)).resolves.toMatchObject({ exit: 2 });
  });

  it("fails a repo with no file to read", async () => {
    // Act
    const report = await run({ [LIST]: listText([], []) }, lintFinding([], keptNowhere()));

    // Assert
    expect(report.exit).toBe(2);
    expect(report.lines[0]).toBe("✗ there's no file to read");
  });

  it("names no file where the lint named none", async () => {
    // Arrange
    const { filename: _none, ...nameless } = finding(A);
    const lint: LintAt = (_root, { length }) =>
      lintOutputSchema.parse(
        JSON.stringify({ diagnostics: [nameless], number_of_files: length, number_of_rules: 1 }),
      );

    // Act
    const { lines } = await run(REPO, lint);

    // Assert
    expect(lines[0]).toMatch(/^✗ no file named: the lint said something else/u);
  });
});

describe("naked-types, refused before it asks the lint", () => {
  it.each([
    ["no list", { [A]: "" }, `✗ ${LIST}: not there`],
    ["a list that isn't JSON", { ...REPO, [LIST]: "{" }, `✗ ${LIST}: not JSON`],
    [
      "a row whose file isn't one, by where it is",
      {
        ...REPO,
        [LIST]: '{ "approvedBy": [], "rows": [{ "file": 3, "most": 1 }], "forGood": [] }',
      },
      expect.stringContaining(`✗ ${LIST}: not as it should be: rows 0 file`),
    ],
    [
      "a file for good with nobody's approval, by its file",
      {
        ...REPO,
        [LIST]: `{ "approvedBy": [], "rows": [], "forGood": [{ "file": "${A}", "why": "a test's" }] }`,
      },
      expect.stringContaining(`✗ ${LIST}: not as it should be: forGood 0 approvedBy ${A}`),
    ],
    [
      "a list with a file twice",
      {
        ...REPO,
        [LIST]: listText(
          [
            [A, 1],
            [A, 2],
          ],
          [],
        ),
      },
      `✗ ${LIST}: listed twice, where each is once: ${A}`,
    ],
  ])("says %s", async (_name, files, line) => {
    // Act, Assert
    await expect(run(files, never)).resolves.toStrictEqual({ exit: 2, counts: [], lines: [line] });
  });
});

describe("naked-types, asked of what it can't look at", () => {
  it("says its usage when given more than a root", async () => {
    // Act
    const report = await nakedTypesRun(
      ["a", "b"],
      fakePortsAt(fakePorts(REPO, "git lists them"), keptNowhere()),
      never,
    );

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
  });

  it("says when git can't list the files", async () => {
    // Act
    const report = await nakedTypesRun(
      [],
      fakePortsAt(fakePorts(REPO, "git can't"), keptNowhere()),
      never,
    );

    // Assert
    expect(report).toStrictEqual({
      exit: 2,
      counts: [],
      lines: ["✗ git couldn't list the root's files"],
    });
  });
});
