import type { RepoPath } from "dalbo-limits";
import { describe, expect, it, vi } from "vitest";
import { type PartPorts, partRulesRun, USAGE } from "#src/partRules/command.ts";
import { type LintAt, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { type FakeFiles, fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import type { Keeps, Words } from "#tests/helpers/written.ts";
import { A, ADAPTER, JSON_STORE, LOADER, TABLE, TABLE_AT } from "./asked.ts";

/** part-rules over a repo, git, the files and the lint stood in (src/partRules/command.ts; slice-063). */

/** The list slice-063 had, as it was. */
const LIST = "part-rules.approved.json";
const REPO = {
  "packages/dalbo/package.json": '{ "name": "dalbo" }',
  "packages/store-json/package.json": '{ "name": "dalbo-store-json" }',
  "packages/facts/package.json": '{ "name": "dalbo-facts" }',
  [A]: "",
  [ADAPTER]: "",
  [LOADER]: "",
  "packages/dalbo/src/commands/b.mjs": "",
  // None of these is looked at.
  "packages/dalbo/src/commands/README.md": "",
  "packages/dalbo/vitest.config.ts": "",
  "packages/dalbo/vitest.stress.config.ts": "",
  "packages/dalbo/tests/unit/a.test.ts": "",
  "packages/dalbo/shared-test/index.ts": "",
  "packages/dalbo-other/src/a.ts": "",
  "packages/dal/src/a.ts": "",
  "packages/store-json/src/a.ts": "",
  "oxlint.config.ts": "",
};
const LOOKED_AT = [A, ADAPTER, LOADER, "packages/dalbo/src/commands/b.mjs"];

/** A lint that reads every file it's asked, and finds `A` imports `said`. */
const lintSaying =
  (said: readonly Words[], asked: Keeps<readonly RepoPath[]>): LintAt =>
  (_root, files) => {
    asked.push(files);
    const diagnostics = said.map((message) => ({
      message,
      code: "parts(what-it-uses)",
      filename: A,
      labels: [{ span: { line: 4, column: 1 } }],
    }));
    return lintOutputSchema.parse(
      JSON.stringify({ diagnostics, number_of_files: files.length, number_of_rules: 1 }),
    );
  };

const USES: readonly Words[] = ["used: dalbo-store-json"];
/** One that `A`'s row has. */
const ALLOWED: readonly Words[] = ["used: dalbo-facts"];
const ran = async (argv: readonly Words[], files: FakeFiles, said: readonly Words[]) => {
  const asked: (readonly RepoPath[])[] = [];
  const ports: PartPorts = {
    portsAt: fakePortsAt(fakePorts(files)),
    lintAt: lintSaying(said, asked),
  };
  const report = await partRulesRun(argv, ports, TABLE);
  return { report, asked };
};

describe("part-rules, over a repo", () => {
  it("asks the lint of the source of each package with a row", async () => {
    // Act
    const { report, asked } = await ran([], REPO, ALLOWED);

    // Assert
    expect(asked).toStrictEqual([LOOKED_AT]);
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: ["part-rules ✓: 4 files in 3 parts, each using what its part may"],
    });
  });

  it("tells a store's package by the table, where no manifest has its name", async () => {
    // Arrange
    const { "packages/store-json/package.json": _none, ...others } = REPO;

    // Act
    const { report } = await ran([], others, USES);

    // Assert
    expect(report.exit).toBe(1);
  });

  it("fails a use the table doesn't allow, counted, though the list there was is put back with it", async () => {
    // Arrange
    const list = JSON.stringify({ approval: "devalbo", files: { [A]: [JSON_STORE] } });

    // Act
    const { report } = await ran(["/a/repo"], { ...REPO, [LIST]: list }, USES);

    // Assert
    expect(report.exit).toBe(1);
    expect(report.counts).toStrictEqual([{ of: JSON_STORE, in: A, many: 1, needsApproval: false }]);
  });
});

describe("part-rules, a file beside the package's folders", () => {
  it("is in no row, so it fails, as a config of any name but vitest's does", async () => {
    // Arrange
    const beside = ["packages/dalbo/stores.ts", "packages/dalbo/other.config.ts"];

    // Act
    const { report, asked } = await ran(
      [],
      { ...REPO, ...Object.fromEntries(beside.map((file) => [file, ""])) },
      ALLOWED,
    );

    // Assert
    expect(asked).toStrictEqual([[...LOOKED_AT, ...beside]]);
    expect(report.lines).toStrictEqual([
      ...beside.map(
        (file) => `✗ ${file}: in no row, so what it may use isn't decided (${TABLE_AT})`,
      ),
      "part-rules ✗: 2 refused, of 6 files",
    ]);
  });
});

describe("part-rules, where it can't look", () => {
  it.each([
    [
      "a package whose name can't be read",
      { ...REPO, "packages/store-json/package.json": "{" },
      "✗ packages/store-json/package.json: not JSON",
    ],
  ])("says %s, and asks no lint", async (_name, files, line) => {
    // Act
    const { report, asked } = await ran([], files, USES);

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [line] });
    expect(asked).toStrictEqual([]);
  });

  it.each([[["a", "b"]], [["--today"]]])("says its usage for %s", async (argv) => {
    // Act
    const { report } = await ran(argv, REPO, USES);

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
  });
});

describe("part-rules, where git or the lint can't be asked", () => {
  it("says when git can't list the files", async () => {
    // Arrange
    const ports: PartPorts = {
      portsAt: fakePortsAt(fakePorts(REPO, "git can't")),
      lintAt: vi.fn<LintAt>(),
    };

    // Act
    const report = await partRulesRun([], ports, TABLE);

    // Assert
    expect(report.lines).toStrictEqual(["✗ git couldn't list the root's files"]);
    expect(ports.lintAt).not.toHaveBeenCalled();
  });

  it("can't judge where the lint can't be believed", async () => {
    // Act
    const { report } = await ran([], REPO, ["something else"]);

    // Assert
    expect(report.exit).toBe(2);
  });
});
