import type { RepoPath } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { type LintAt, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { startsGitRun, USAGE } from "#src/startsGit/command.ts";
import { PUTS_TOGETHER } from "#src/startsGit/startsGit.contract.ts";
import { fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import type { Keeps, Words } from "#tests/helpers/written.ts";
import { listText } from "./asked.ts";
import { keptNowhere } from "#tests/helpers/written.ts";

/** starts-git over a repo, its files and the lint stood in (slice-066, Design 8). */

const LIST = "starts-git.approved.json";
const HELD = [
  ...PUTS_TOGETHER,
  "packages/a/src/deep/a.ts",
  "packages/a/bin/a.ts",
  "packages/a/shared-test/a.ts",
  "packages/a/vitest.config.ts",
  "packages/dalbo/tests/tags/testTags.ts",
  "packages/dalbo/tests/stress/stress.ts",
  "oxlint.config.ts",
];
const NOT_HELD = [
  "packages/version-control-git/src/runner.ts",
  "packages/version-control-git/vitest.config.ts",
  "packages/a/tests/unit/a.test.ts",
  "packages/a/tests/tags/a.ts",
  "packages/dalbo/tests/helpers/git/noGit.ts",
  "packages/a/README.md",
  "archive/dalbo/src/a.ts",
  "docs/checks/a.ts",
];
const REPO = {
  [LIST]: listText([], []),
  ...Object.fromEntries([...HELD, ...NOT_HELD].map((file) => [file, ""])),
};

/** A lint that reads every file it's asked, and finds git's package where the two are put together, with `said` in each of `found`. */
const lintFinding =
  (found: readonly Words[], said: Words, asked: Keeps<readonly RepoPath[]>): LintAt =>
  (_root, files) => {
    asked.push(files);
    const each = [
      ...PUTS_TOGETHER.map((file) => ({ file: String(file), message: "package" })),
      ...found.map((file) => ({ file, message: said })),
    ];
    return lintOutputSchema.parse(
      JSON.stringify({
        diagnostics: each.map(({ file, message }) => ({
          message,
          code: "versions(starts-git)",
          filename: file,
          labels: [{ span: { line: 1, column: 5 } }],
        })),
        number_of_files: files.length,
        number_of_rules: 1,
      }),
    );
  };
const run = (found: readonly Words[], said: Words) =>
  startsGitRun(
    [],
    fakePortsAt(fakePorts(REPO, "git lists them"), keptNowhere()),
    lintFinding(found, said, Array.of<readonly RepoPath[]>()),
  );
const never: LintAt = () => {
  throw new Error("the lint was asked");
};

describe("starts-git, over a repo", () => {
  it("looks at each package's own TypeScript, its configs and the root's, and dalbo's programs among its tests", async () => {
    // Arrange
    const asked: (readonly RepoPath[])[] = [];

    // Act
    const report = await startsGitRun(
      [],
      fakePortsAt(fakePorts(REPO, "git lists them"), keptNowhere()),
      lintFinding([], "", asked),
    );

    // Assert
    expect(asked).toStrictEqual([HELD]);
    expect(report.exit).toBe(0);
  });

  it("fails one that leads to git and isn't listed", async () => {
    // Act
    const { exit, lines } = await run(["packages/a/bin/a.ts"], "name");

    // Assert
    expect(exit).toBe(1);
    expect(lines[0]).toMatch(/^✗ packages\/a\/bin\/a\.ts:1:5: git by its name/u);
  });

  it("can't be believed where the lint says anything else", async () => {
    // Act
    const { exit } = await run(["packages/a/bin/a.ts"], "nothing we know");

    // Assert
    expect(exit).toBe(2);
  });
});

describe("starts-git, refused before it asks the lint", () => {
  it.each([
    ["no list", { "a.ts": "" }, `✗ ${LIST}: not there`],
    ["a list that isn't JSON", { [LIST]: "{" }, `✗ ${LIST}: not JSON`],
  ])("says %s", async (_what, files, line) => {
    // Act
    const report = await startsGitRun(
      [],
      fakePortsAt(fakePorts(files, "git lists them"), keptNowhere()),
      never,
    );

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [line] });
  });

  it("says its usage when given more than a root", async () => {
    // Act
    const report = await startsGitRun(
      ["a", "b"],
      fakePortsAt(fakePorts(REPO, "git lists them"), keptNowhere()),
      never,
    );

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
  });

  it("says when the files can't be listed", async () => {
    // Act
    const report = await startsGitRun(
      ["/a"],
      fakePortsAt(fakePorts(REPO, "git can't"), keptNowhere()),
      never,
    );

    // Assert
    expect(report.lines).toStrictEqual(["✗ the root's files couldn't be listed"]);
  });
});
