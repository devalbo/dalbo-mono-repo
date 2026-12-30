import { describe, expect, it } from "vitest";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedWith } from "#tests/helpers/onPackages.ts";

/** slice-064b, Designs 4, 5 and 10: what it says it changed, and a path in a string, where a fault was caught by no test. */

const FROM = "packages/a/src/one.ts";
const USE = "packages/a/src/use.ts";
const C = "packages/c/package.json";
const ONE = "export const one = 1;\n";
const MOVES = [{ from: FROM, to: "packages/c/src/one.ts" }];

describe("what a move says", () => {
  it("has each file it changed, by how many places", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      [USE]:
        'import { one } from "./one.ts";\nexport const use = one;\nexport { one } from "./one.ts";\n',
      "packages/a/src/other.ts": 'import { near } from "./near.ts";\nexport const other = near;\n',
      "packages/a/src/near.ts": "export const near = 0;\n",
    };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.changed).toStrictEqual([{ file: USE, places: 2 }]);
  });

  it("names a path in a string by itself, as a mock has it, and no import", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      [USE]:
        'import { one } from "./one.ts";\ndeclare const mock: (path: string) => void;\nmock("./one.ts");\nmock("one.ts");\nmock("./other.ts");\nexport const use = one;\n',
      "packages/a/src/other.ts": "export const other = 0;\n",
    };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.mentions).toStrictEqual([{ file: USE, line: 3, in: "string" }]);
  });
});

describe("a line that says an old path more than once", () => {
  it("is named once, where it's an old path both as it's said and by where it comes to", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      [USE]: 'declare const mock: (path: string) => void;\nmock("../src/one.ts");\n',
    };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.mentions).toStrictEqual([{ file: USE, line: 2, in: "string" }]);
  });

  it("is named for each kind, where it's in a string there and in a comment", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      [USE]: 'export const at = "src/one.ts"; // src/one.ts, and src/one.ts\n',
    };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.mentions).toHaveLength(2);
    expect(report.mentions).toContainEqual({ file: USE, line: 1, in: "string" });
    expect(report.mentions).toContainEqual({ file: USE, line: 1, in: "comment" });
  });
});
