import { describe, expect, it } from "vitest";
import { moveAskedSchema } from "#src/moving.contract.ts";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedOn } from "#tests/helpers/onMoving.ts";
import { movedWith } from "#tests/helpers/onPackages.ts";

/** slice-064b, Designs 4, 5 and 10: how a name is taken, and what's said, where a fault was caught by no test. */

const FROM = "packages/a/src/one.ts";
const USE = "packages/a/src/use.ts";
const USED = "packages/b/src/use.ts";
const TRIED = "packages/a/tests/use.ts";
const INDEX = "packages/a/src/index.ts";
const C = "packages/c/package.json";
const ONE = "export const one = 1;\n";
const MOVES = [{ from: FROM, to: "packages/c/src/one.ts" }];

const REFUSED = [
  {
    title:
      "goes to a tests folder, and is had by its old package's name in a test that goes to another",
    moves: [
      { from: FROM, to: "packages/c/tests/one.ts" },
      { from: TRIED, to: "packages/b/tests/use.ts" },
    ],
    in: [INDEX, TRIED],
    files: {
      [FROM]: ONE,
      [INDEX]: 'export { one } from "./one.ts";\n',
      [TRIED]: 'import { one } from "a";\nexport const use = one;\n',
    },
    why: "in-tests-or-bin",
  },
  {
    title: "is had by default, among its other names",
    moves: MOVES,
    in: [USE],
    files: {
      [FROM]: "export const two = 2;\nexport default two;\n",
      [USE]: 'import { default as one, two } from "./one.ts";\nexport const use = one + two;\n',
    },
    why: "by-default",
  },
];

describe("a name that can't be given", () => {
  it.each(REFUSED)(
    "stops the move, where its file $title",
    async ({ moves, in: where, files, why }) => {
      // Act
      const { answer, after } = await movedOn(
        files,
        moveAskedSchema.parse({ codemod: "move", moves }),
      );

      // Assert
      expect(answer).toStrictEqual({
        refused: "cant-be-given",
        places: where.map((file) => ({ file, line: 1, why })),
      });
      expect(after).toStrictEqual(files);
    },
  );
});

describe("a name that's taken from where it is now", () => {
  it("is beside the others from there, where its file comes to whoever has it, and some stay", async () => {
    // Arrange
    const files: Files = {
      [FROM]: "export const one = 1;\nexport const uno = 1;\n",
      "packages/a/src/two.ts": "export const two = 2;\n",
      [INDEX]: 'export { one, uno } from "./one.ts";\nexport { two } from "./two.ts";\n',
      [USED]: 'import { one, uno, two } from "a";\nexport const use = one + uno + two;\n',
    };

    // Act
    const moves = [{ from: FROM, to: "packages/b/src/one.ts" }];
    const { after } = await movedWith(files, moves, C);

    // Assert
    expect(after[USED]).toContain('import { one, uno } from "./one.ts";');
    expect(after[USED]).toContain('import { two } from "a";');
  });

  it("is given as a value, where it's a type's name too", async () => {
    // Arrange
    const files: Files = {
      [FROM]: "export const one = 1;\nexport type one = 1;\n",
      [USE]: 'import { one } from "./one.ts";\nexport const use: one = one;\n',
    };

    // Act
    const { after } = await movedWith(files, MOVES, C);

    // Assert
    expect(after["packages/c/src/index.ts"]).toBe('export { one } from "./one.ts";\n');
  });
});
