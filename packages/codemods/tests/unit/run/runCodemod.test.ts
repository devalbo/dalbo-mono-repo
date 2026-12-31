import { repoPathSchema } from "dalbo-limits";
import { failsBy } from "dalbo-version-control/shared-test";
import { describe, expect, it } from "vitest";
import { codemodAskedSchema } from "#src/codemod.contract.ts";
import { runCodemod } from "#src/run/runCodemod.ts";
import { madeRepo, type Written } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

const askedUnder = (...under: readonly Text[]) =>
  codemodAskedSchema.parse({ codemod: "strict-equal", under });

const LOOSE = 'import { expect } from "vitest";\nexpect(1).toEqual(1);\nexpect(2).toEqual(2);\n';
const STRICT = LOOSE.replaceAll("toEqual", "toStrictEqual");
const A = repoPathSchema.parse("packages/one/tests/a.test.ts");
const B = repoPathSchema.parse("packages/one/tests/deep/b.test.ts");
const BOTH: readonly Written[] = [
  [A, LOOSE],
  [B, LOOSE],
];

describe("a run", () => {
  it("only says, without its being asked to write: nothing's saved, asked of git or formatted", async () => {
    // Arrange
    const repo = madeRepo(BOTH, [A]);

    // Act
    const report = await runCodemod(askedUnder("packages"), "only-says", repo);

    // Assert
    expect(report).toStrictEqual({
      asked: askedUnder("packages"),
      saving: "only-says",
      changed: [
        { file: A, places: 2 },
        { file: B, places: 2 },
      ],
      left: [],
      names: [],
      grown: [],
    });
    expect(repo.textOf(A)).toBe(LOOSE);
    expect({ asked: repo.asked, formatted: repo.formatted }).toStrictEqual({
      asked: [],
      formatted: [],
    });
  });

  it("asks of git once, saves, and has what it saved formatted once", async () => {
    // Arrange
    const repo = madeRepo(BOTH, []);

    // Act
    await runCodemod(askedUnder("packages"), "writes", repo);

    // Assert
    expect([repo.textOf(A), repo.textOf(B)]).toStrictEqual([STRICT, STRICT]);
    expect({ asked: repo.asked, formatted: repo.formatted }).toStrictEqual({
      asked: [[A, B]],
      formatted: [[A, B]],
    });
  });
});

describe("what a run reads and changes", () => {
  it("made twice changes nothing the second time, and has nothing formatted", async () => {
    // Arrange
    const repo = madeRepo(BOTH, []);
    await runCodemod(askedUnder("packages"), "writes", repo);

    // Act
    const again = await runCodemod(askedUnder("packages"), "writes", repo);

    // Assert
    expect(again).toMatchObject({ changed: [], left: [] });
    expect(repo.formatted).toHaveLength(1);
  });

  it.each([
    ["a folder", "packages/one/tests/deep"],
    ["a folder, with its slash", "packages/one/tests/deep/"],
    ["a file", B],
  ])("changes what's under %s alone", async (_what, under) => {
    // Arrange
    const repo = madeRepo(BOTH, []);

    // Act
    await runCodemod(askedUnder(under), "writes", repo);

    // Assert
    expect([repo.textOf(A), repo.textOf(B)]).toStrictEqual([LOOSE, STRICT]);
  });

  it("reads no archive, fixture, build or install", async () => {
    // Arrange
    const inOne = ["fixtures", "tests/fixtures", "dist", ".check", "node_modules/b"];
    const passedBy = ["archive/old", ...inOne.map((folder) => `packages/one/${folder}`)].map(
      (folder): Written => [`${folder}/a.ts`, LOOSE],
    );
    const repo = madeRepo([...BOTH, ["archive/old/package.json", "{}"], ...passedBy], []);

    // Act
    const report = await runCodemod(askedUnder("."), "only-says", repo);

    // Assert
    expect(report).toMatchObject({ changed: [{ file: A }, { file: B }] });
  });
});

describe("a run that's refused saves nothing", () => {
  it("over a file with changes not committed, naming each", async () => {
    // Arrange
    const repo = madeRepo(BOTH, [B]);

    // Act
    const refused = await runCodemod(askedUnder("packages"), "writes", repo);

    // Assert
    expect(refused).toStrictEqual({ refused: "not-committed", files: [B] });
    expect([repo.textOf(A), repo.textOf(B)]).toStrictEqual([LOOSE, LOOSE]);
  });

  it("where git can't say what's committed, in git's words", async () => {
    // Arrange
    const repo = { ...madeRepo(BOTH, []), notCommitted: () => failsBy("it broke") };

    // Act
    const refused = await runCodemod(askedUnder("packages"), "writes", repo);

    // Assert
    expect(refused).toStrictEqual({ refused: "cant-ask", said: "it broke" });
    expect([repo.textOf(A), repo.textOf(B)]).toStrictEqual([LOOSE, LOOSE]);
  });

  it("over a folder with no source, though another has some, and one that only begins the same", async () => {
    // Arrange
    const repo = madeRepo(BOTH, []);

    // Act
    const refused = await runCodemod(askedUnder(A, "packages/on"), "writes", repo);

    // Assert
    expect(refused).toStrictEqual({ refused: "no-source", under: "packages/on" });
    expect(repo.textOf(A)).toBe(LOOSE);
  });
});

describe("a run over what can't be read saves nothing", () => {
  it("over syntax it can't read, wherever that is", async () => {
    // Arrange
    const bad = "packages/one/src/bad.ts";
    const repo = madeRepo([...BOTH, [bad, "const = ;\n"]], []);

    // Act
    const refused = await runCodemod(askedUnder(A), "writes", repo);

    // Assert
    expect(refused).toStrictEqual({ refused: "unreadable", files: [bad] });
  });

  it("over a codemods.json that isn't as it should be, saying what", async () => {
    // Arrange
    const repo = madeRepo([...BOTH, ["codemods.json", '{ "names": [] }']], []);

    // Act
    const refused = await runCodemod(askedUnder(A), "writes", repo);

    // Assert
    expect(refused).toMatchObject({ refused: "asked-wrongly" });
    expect(JSON.stringify(refused)).toContain("codemods.json: not as it should be: pure");
  });
});
