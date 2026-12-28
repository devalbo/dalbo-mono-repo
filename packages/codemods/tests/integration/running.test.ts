import { writeFile } from "node:fs/promises";
import { join } from "node:path";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { codemodReportSchema } from "#src/codemod.contract.ts";
import { askedOf, awaitAlone, FAR, TOP } from "#tests/helpers/cases.ts";
import { type Files, ONE, ranOn, type Source, workspaceOf } from "#tests/helpers/onFiles.ts";

/** slice-064a, Designs 2 to 5 and 11: what a run reads, what it may change, and when it saves nothing. */

const ASKED = askedOf("strict-equal");
const LOOSE: Source = `${TOP}expect([1]).toEqual([1]);\n`;
const TWO = "packages/a/tests/two.test.ts";
const BOTH: Files = { [ONE]: LOOSE, [TWO]: LOOSE };
const repoPath = (path: Source) => repoPathSchema.parse(path);
const asIt = (files: Files) => new Map(Object.entries(files));

describe("without --write", () => {
  it("says what it would change, saves nothing, and asks nothing of git or the formatter", async () => {
    // Act
    const { answer, after, askedOfGit, formatted } = await ranOn({
      files: BOTH,
      asked: ASKED,
      saving: "only-says",
    });

    // Assert
    expect(after).toStrictEqual(asIt(BOTH));
    expect(askedOfGit).toStrictEqual([]);
    expect(formatted).toStrictEqual([]);
    expect(answer).toMatchObject({
      asked: ASKED,
      saving: "only-says",
      changed: [
        { file: ONE, places: 1 },
        { file: TWO, places: 1 },
      ],
    });
  });
});

describe("with --write", () => {
  it("is refused where one of its files isn't committed, and none is saved", async () => {
    // Act
    const { answer, after, askedOfGit } = await ranOn({
      files: BOTH,
      asked: ASKED,
      notCommitted: [repoPath(TWO)],
    });

    // Assert
    expect(answer).toStrictEqual({ refused: "not-committed", files: [TWO] });
    expect(after).toStrictEqual(asIt(BOTH));
    expect(askedOfGit).toStrictEqual([[ONE, TWO]]);
  });

  it("gives the formatter all it saved, once, and nothing where nothing changed", async () => {
    // Arrange
    const { run } = await workspaceOf(BOTH);

    // Act
    const { after, formatted } = await run({ asked: ASKED });
    const again = await run({ asked: ASKED });

    // Assert
    expect(formatted).toStrictEqual([after]);
    expect(again.formatted).toStrictEqual([]);
  });

  it("isn't refused for one it wouldn't change", async () => {
    // Act
    const { answer } = await ranOn({
      files: { ...BOTH, [TWO]: `${TOP}expect(1).toBe(1);\n` },
      asked: ASKED,
      notCommitted: [repoPath(TWO)],
    });

    // Assert
    expect(answer).toMatchObject({ changed: [{ file: ONE }] });
  });
});

describe("run again", () => {
  it("changes nothing the second time, by each of the four", async () => {
    // Arrange
    const { run } = await workspaceOf({
      [ONE]: `${TOP}const got = () => Promise.resolve([1]);\nconst add = (a: number, b = 1) => a + b;\nexpect(await got()).toEqual([1]);\nvoid add(1);\nvoid tidy;\n`,
    });
    const each = [
      askedOf("strict-equal"),
      askedOf("expect-resolves"),
      awaitAlone(FAR),
      askedOf("required-parameter"),
    ];

    const changedBy = async (): Promise<readonly (readonly RepoPath[])[]> => {
      const all: (readonly RepoPath[])[] = [];
      for (const asked of each) {
        const { answer } = await run({ asked });
        all.push(codemodReportSchema.parse(answer).changed.map(({ file }) => file));
      }
      return all;
    };

    // Act
    const first = await changedBy();
    const again = await changedBy();

    // Assert
    expect(first).toStrictEqual([[ONE], [ONE], [], [ONE]]);
    expect(again).toStrictEqual([[], [], [], []]);
  });
});

describe("what's read, and what may be changed", () => {
  it("is never a fixtures folder's, nor a folder's that's no package of the workspace", async () => {
    // Arrange
    const files: Files = {
      [ONE]: LOOSE,
      "packages/a/fixtures/wrong.test.ts": LOOSE,
      "packages/a/tests/fixtures/wrong.test.ts": LOOSE,
      "archive/old/package.json": '{ "name": "old" }',
      "archive/old/tsconfig.json": "{}",
      "archive/old/old.test.ts": LOOSE,
    };

    // Act
    const { answer } = await ranOn({ files, asked: ASKED });

    // Assert
    expect(answer).toMatchObject({ changed: [{ file: ONE, places: 1 }], left: [] });
  });

  it("is only what's under the folders asked", async () => {
    // Act
    const { answer } = await ranOn({
      files: { ...BOTH, "packages/a/src/three.ts": LOOSE },
      asked: askedOf("strict-equal", "packages/a/src"),
    });

    // Assert
    expect(answer).toMatchObject({ changed: [{ file: "packages/a/src/three.ts" }] });
  });
});

describe("a run that's refused", () => {
  it("is so by a folder with no source", async () => {
    // Act
    const { answer } = await ranOn({
      files: BOTH,
      asked: askedOf("strict-equal", "packages/none"),
    });

    // Assert
    expect(answer).toStrictEqual({ refused: "no-source", under: "packages/none" });
  });

  it("is so by a file it can't read as TypeScript, and none is saved", async () => {
    // Arrange
    const files = { ...BOTH, [TWO]: `${LOOSE}const = ;\n` };

    // Act
    const { answer, after } = await ranOn({ files, asked: ASKED });

    // Assert
    expect(answer).toStrictEqual({ refused: "unreadable", files: [TWO] });
    expect(after).toStrictEqual(asIt(files));
  });

  it("is so by a codemods.json that isn't one", async () => {
    // Arrange
    const { root, run } = await workspaceOf(BOTH);
    await writeFile(join(root, "codemods.json"), '{ "names": [] }');

    // Act
    const { answer } = await run({ asked: ASKED });

    // Assert
    expect(answer).toMatchObject({ refused: "asked-wrongly" });
  });
});
