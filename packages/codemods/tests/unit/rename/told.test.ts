import { describe, expect, it } from "vitest";
import { renamedReportSchema } from "#src/moving.contract.ts";
import type { Files } from "#tests/helpers/onFiles.ts";
import { type Asked, FILE, IMPORT, MEMBER, renamedOn, TOP, USE } from "#tests/helpers/renaming.ts";

/** slice-064b, Design 2: which places `rename` tells of and which it passes by, where a fault was caught by no test. */

const MAYBE = "export interface Keeping {\n  readonly opened?: number;\n  readonly n: number;\n}\n";

const toldOf = async (files: Files, asked: Asked) => {
  const { answer } = await renamedOn(files, asked);
  return renamedReportSchema.parse(answer).mentions;
};

describe("a key that's told of, where the member's optional", () => {
  it("is the one by that name alone: no other key, and no value that's called the same", async () => {
    // Arrange
    const use = `${IMPORT}const opened = 2;\nconst given = {\n  opened: 1,\n  n: opened,\n};\nexport const kept: Keeping = given;\n`;

    // Act
    const mentions = await toldOf({ [FILE]: MAYBE, [USE]: use }, MEMBER);

    // Assert
    expect(mentions).toStrictEqual([{ file: USE, line: 4, in: "key" }]);
  });

  it("isn't one that's changed", async () => {
    // Arrange
    const use = `${IMPORT}export const kept: Keeping = {\n  opened: 1,\n  n: 1,\n};\n`;

    // Act
    const mentions = await toldOf({ [FILE]: MAYBE, [USE]: use }, MEMBER);

    // Assert
    expect(mentions).toStrictEqual([]);
  });
});

describe("a string that's told of", () => {
  it("is one before what's changed or after it, and never the one that is", async () => {
    // Arrange
    const use = `${IMPORT}export const one = "opened";\nexport const got = (k: Keeping) => k["opened"];\nexport const two = "opened";\n`;

    // Act
    const mentions = await toldOf({ [FILE]: MAYBE, [USE]: use }, MEMBER);

    // Assert
    expect(mentions).toStrictEqual([
      { file: USE, line: 2, in: "string" },
      { file: USE, line: 4, in: "string" },
    ]);
  });
});

describe("a comment that's told of", () => {
  it("may be in a tag of a doc comment", async () => {
    // Arrange
    const use = `${IMPORT}/**\n * One.\n * @remarks it was opened then\n */\nexport type Left = Keeping;\n`;

    // Act
    const mentions = await toldOf({ [FILE]: MAYBE, [USE]: use }, MEMBER);

    // Assert
    expect(mentions).toStrictEqual([{ file: USE, line: 4, in: "comment" }]);
  });

  it("has the whole name, a `$` in it too", async () => {
    // Arrange
    const files = {
      [FILE]: "export const at$one = 1;\n",
      [USE]: "// at$one, once\n// at$ones, at$one$ and $at$one\nexport const two = 2;\n",
    };

    // Act
    const mentions = await toldOf(files, { ...TOP, name: "at$one", to: "atOne" });

    // Assert
    expect(mentions).toStrictEqual([{ file: USE, line: 1, in: "comment" }]);
  });
});

describe("a file that's no code", () => {
  it("isn't looked in where it's no text", async () => {
    // Act
    const mentions = await toldOf({ [FILE]: MAYBE, "docs/one.png": "\0 opened\n" }, MEMBER);

    // Assert
    expect(mentions).toStrictEqual([]);
  });
});
