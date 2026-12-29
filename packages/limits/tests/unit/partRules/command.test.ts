import type { FileText, RepoPath } from "dalbo-limits";
import { describe, expect, it, vi } from "vitest";
import { type PartPorts, partRulesRun, USAGE } from "#src/partRules/command.ts";
import { type LintAt, lintOutputSchema } from "#src/reading/ruleOutput.ts";
import { type FakeFiles, fakePorts, fakePortsAt } from "#tests/helpers/fakePorts.ts";
import type { Keeps, Words } from "#tests/helpers/written.ts";
import { A, ADAPTER, JSON_STORE, LOADER, TABLE, TABLE_AT } from "./asked.ts";

/** part-rules over a repo, git, the files and the lint stood in (src/partRules/command.ts; slice-063). */

const LIST = "part-rules.approved.json";
const listText = (files: Readonly<Record<Words, readonly Words[]>>): Words =>
  JSON.stringify({ approval: "devalbo", files });
const REPO = {
  [LIST]: listText({ [A]: [JSON_STORE] }),
  "packages/dalbo/package.json": '{ "name": "dalbo" }',
  "packages/store-json/package.json": '{ "name": "dalbo-store-json" }',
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
const ran = (argv: readonly Words[], files: FakeFiles, said: readonly Words[]) => {
  const asked: (readonly RepoPath[])[] = [];
  const written: FileText[] = [];
  const ports: PartPorts = {
    portsAt: fakePortsAt(fakePorts(files)),
    lintAt: lintSaying(said, asked),
    writeList: (_root, text) => {
      written.push(text);
    },
  };
  return { report: partRulesRun(argv, ports, TABLE), asked, written };
};

describe("part-rules, over a repo", () => {
  it("asks the lint of the source of each package with a row, and counts each file's packages", () => {
    // Act
    const { report, asked, written } = ran([], REPO, USES);

    // Assert
    expect(asked).toStrictEqual([LOOKED_AT]);
    expect(written).toStrictEqual([]);
    expect(report).toStrictEqual({
      exit: 0,
      counts: [{ of: JSON_STORE, in: A, many: 1, needsApproval: true }],
      lines: [
        "part-rules ✓: 4 files in 3 parts, each using what its part may but for the 1 uses listed",
      ],
    });
  });

  it("tells a store's package by the table, where no manifest has its name", () => {
    // Arrange
    const { "packages/store-json/package.json": _none, ...others } = REPO;

    // Act, Assert
    expect(ran([], others, USES).report.exit).toBe(0);
  });

  it("fails a use that isn't listed", () => {
    // Act, Assert
    expect(ran(["/a/repo"], { ...REPO, [LIST]: listText({}) }, USES).report.exit).toBe(1);
  });

  it("writes the list brought down, by --today, and says what it took out", () => {
    // Act
    const { report, written } = ran(["--today"], REPO, []);

    // Assert
    expect(report).toStrictEqual({
      exit: 0,
      counts: [],
      lines: [`${LIST}: 0 uses, 1 before`, `taken out: ${A}, dalbo-store-json`],
    });
    expect(written).toStrictEqual(['{\n  "approval": "devalbo",\n  "files": {}\n}\n']);
  });
});

describe("part-rules, a file beside the package's folders", () => {
  it("is in no row, so it fails, as a config of any name but vitest's does", () => {
    // Arrange
    const beside = ["packages/dalbo/stores.ts", "packages/dalbo/other.config.ts"];

    // Act
    const { report, asked } = ran(
      [],
      { ...REPO, ...Object.fromEntries(beside.map((file) => [file, ""])) },
      USES,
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
    ["no list", { [A]: "" }, `✗ ${LIST}: not there`],
    [
      "a list with a file twice",
      { ...REPO, [LIST]: `{"approval":"d","files":{"${A}":["a"],"${A}":["b"]}}` },
      `✗ ${LIST}: listed twice, where each is once: ${A}`,
    ],
    [
      "a list with a package twice in a file's row",
      { ...REPO, [LIST]: listText({ [A]: [JSON_STORE, JSON_STORE] }) },
      `✗ ${LIST}: listed twice, where each is once: a package of ${A}'s`,
    ],
    [
      "a package whose name can't be read",
      { ...REPO, "packages/store-json/package.json": "{" },
      "✗ packages/store-json/package.json: not JSON",
    ],
  ])("says %s, and asks no lint", (_name, files, line) => {
    // Act
    const { report, asked } = ran([], files, USES);

    // Assert
    expect(report).toStrictEqual({ exit: 2, counts: [], lines: [line] });
    expect(asked).toStrictEqual([]);
  });

  it.each([[["a", "b"]], [["--todya"]]])("says its usage for %s", (argv) => {
    // Act, Assert
    expect(ran(argv, REPO, USES).report).toStrictEqual({ exit: 2, counts: [], lines: [USAGE] });
  });
});

describe("part-rules, where git or the lint can't be asked", () => {
  it("says when git can't list the files", () => {
    // Arrange
    const ports: PartPorts = {
      portsAt: fakePortsAt(fakePorts(REPO, "git can't")),
      lintAt: vi.fn<LintAt>(),
      writeList: vi.fn<PartPorts["writeList"]>(),
    };

    // Act
    const report = partRulesRun(["--today"], ports, TABLE);

    // Assert
    expect(report.lines).toStrictEqual(["✗ git couldn't list the root's files"]);
    expect(ports.lintAt).not.toHaveBeenCalled();
    expect(ports.writeList).not.toHaveBeenCalled();
  });

  it("writes nothing where the lint can't be believed", () => {
    // Act
    const { report, written } = ran(["--today"], REPO, ["something else"]);

    // Assert
    expect(report.exit).toBe(2);
    expect(written).toStrictEqual([]);
  });
});
