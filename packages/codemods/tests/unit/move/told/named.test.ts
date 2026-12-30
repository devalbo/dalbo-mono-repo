import { describe, expect, it } from "vitest";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedWith } from "#tests/helpers/onPackages.ts";

/** slice-064b, Designs 9 and 10: what a move names for somebody to read, where a fault was caught by no test. */

const FROM = "packages/a/src/one.ts";
const NEAR = "packages/a/src/near.ts";
const TO = "packages/a/src/deep/one.ts";
const C = "packages/c/package.json";
const ONE = "export const one = 1;\n";
const NEARS = "export const near = 0;\n";
const MOVES = [{ from: FROM, to: TO }];

describe("a path that's only said", () => {
  it("is named by its place in its package, and only in that package", async () => {
    // Arrange
    const said = "/** As src/one.ts has it. */\nexport const near = 0;\n";
    const files: Files = { [FROM]: ONE, [NEAR]: said, "packages/b/src/far.ts": said };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.mentions).toStrictEqual([{ file: NEAR, line: 1, in: "comment" }]);
  });

  it("is named in a file that moves, where it's of one that stays", async () => {
    // Arrange
    const text =
      'declare const mock: (path: string) => void;\nmock("./near.ts");\nmock("./none.ts");\n';
    const files: Files = { [FROM]: `${text}${ONE}`, [NEAR]: NEARS };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.mentions).toStrictEqual([{ file: TO, line: 2, in: "string" }]);
  });
});

describe("a rule in a config of moon's", () => {
  it.each(["moon.yml", ".moon/tasks.yml"])("is named, in %s", async (config) => {
    // Arrange
    const files: Files = { [FROM]: ONE, [config]: 'inputs:\n  - "src/*.ts"\n' };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    expect(report.rules).toStrictEqual([
      { file: config, line: 2, covers: "src/*.ts", only: "the-old-place", moved: TO },
    ]);
  });
});
