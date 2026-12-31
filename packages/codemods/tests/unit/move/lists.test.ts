import { describe, expect, it } from "vitest";
import type { Source } from "#tests/helpers/onFiles.ts";
import { movedWith } from "#tests/helpers/onPackages.ts";

/** slice-064b, Design 8: the approved lists' rows, by file and by folder. */

const FROM = "packages/a/src/one.ts";
const ONE = "export const one = 1;\n";

const listOf = (folder: Source) => ({ rows: [{ folder, most: 14 }], forGood: [] });
const rows = (file: Source) => [{ file }, { rule: "a rule of its own" }];

describe("a list that's kept by folder", () => {
  const LIST = "folder-sizes.approved.json";
  const files = {
    "packages/a/src/old/one.ts": ONE,
    [LIST]: JSON.stringify(listOf("packages/a/src/old")),
  };

  it("has a folder's row at its new place, where it's moved whole to where there was none", async () => {
    // Act
    const { left, report } = await movedWith(
      files,
      [{ from: "packages/a/src/old", to: "packages/a/src/new" }],
      LIST,
    );

    // Assert
    expect(left).toStrictEqual(listOf("packages/a/src/new"));
    expect(report.rows).toStrictEqual([
      { list: LIST, file: "packages/a/src/old", to: "packages/a/src/new", most: 14 },
    ]);
  });

  it("is let be where the folder it goes to has files already", async () => {
    // Arrange
    const there = { ...files, "packages/a/src/new/two.ts": "export const two = 2;\n" };

    // Act
    const { left, report } = await movedWith(
      there,
      [{ from: "packages/a/src/old", to: "packages/a/src/new" }],
      LIST,
    );

    // Assert
    expect(left).toStrictEqual(listOf("packages/a/src/old"));
    expect(report.rows).toStrictEqual([]);
  });
});

describe("a folder that isn't moved whole", () => {
  it("keeps its row where one file of it goes somewhere else", async () => {
    // Arrange
    const list = [{ folder: "packages/a/src/old", most: 14 }];
    const files = {
      "packages/a/src/old/one.ts": ONE,
      "packages/a/src/old/two.ts": "export const two = 2;\n",
      "own.approved.json": JSON.stringify(list),
    };
    const moves = [
      { from: "packages/a/src/old", to: "packages/a/src/new" },
      { from: "packages/a/src/old/two.ts", to: "packages/a/src/two.ts" },
    ];

    // Act
    const { left } = await movedWith(files, moves, "own.approved.json");

    // Assert
    expect(left).toStrictEqual(list);
  });
});

describe("a list that's rows alone", () => {
  it("has a file's row at its new place, and one that's kept by neither as it was", async () => {
    // Arrange
    const files = { [FROM]: ONE, "own.approved.json": JSON.stringify(rows(FROM)) };
    const to = "packages/a/src/deep/one.ts";

    // Act
    const { left, report } = await movedWith(files, [{ from: FROM, to }], "own.approved.json");

    // Assert
    expect(left).toStrictEqual(rows(to));
    expect(report.rows).toStrictEqual([{ list: "own.approved.json", file: FROM, to, most: null }]);
  });

  it("isn't told of for the old place, which it had and has no more", async () => {
    // Arrange
    const files = { [FROM]: ONE, "own.approved.json": JSON.stringify(rows(FROM)) };
    const moves = [{ from: FROM, to: "packages/a/src/deep/one.ts" }];

    // Act
    const { report } = await movedWith(files, moves, "own.approved.json");

    // Assert
    expect(report.mentions).toStrictEqual([]);
  });
});
