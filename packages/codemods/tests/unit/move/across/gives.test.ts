import { describe, expect, it } from "vitest";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedWith, packageIs } from "#tests/helpers/onPackages.ts";

/** slice-064b, Design 5: what a package gives of what it's come to have, where a fault in it was caught by no test. */

const C = "packages/c/package.json";
const FROM = "packages/a/src/one.ts";
const TO = "packages/c/src/one.ts";
const ONE = "export const one = 1;\n";
const USE = 'import { one } from "./one.ts";\nexport const use = one;\n';
const MOVES = [{ from: FROM, to: TO }];

describe("what a package that things go to gives", () => {
  it("is its own alone, where files go to two packages at once", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      "packages/a/src/two.ts": "export const two = 2;\n",
      "packages/a/src/use.ts": `import { two } from "./two.ts";\n${USE}export const also = two;\n`,
    };
    const moves = [...MOVES, { from: "packages/a/src/two.ts", to: "packages/b/src/two.ts" }];

    // Act
    const { report } = await movedWith(files, moves, C);

    // Assert
    const gives = report.packages.map((each) => [each.package, each.gives.map(({ name }) => name)]);
    expect(Object.fromEntries(gives)).toMatchObject({
      "packages/b": ["two"],
      "packages/c": ["one"],
    });
  });

  it("is used by code, where code and a test both have it", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": USE,
      "packages/a/tests/use.ts": 'import { one } from "#src/one.ts";\nexport const tried = one;\n',
    };

    // Act
    const { report } = await movedWith(files, MOVES, C);

    // Assert
    const into = report.packages.find((each) => each.package === "packages/c");
    expect(into?.gives).toStrictEqual([{ name: "one", usedBy: "code" }]);
  });
});

describe("the entry it gives a name by", () => {
  it("is by an entry with conditions, which stays as it's written", async () => {
    // Arrange
    const exports = { ".": { types: "./src/index.ts", default: "./src/index.ts" } };
    const files: Files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": USE,
      [C]: packageIs("c", { exports }),
    };

    // Act
    const { left, after } = await movedWith(files, MOVES, C);

    // Assert
    expect(left).toHaveProperty("exports", exports);
    expect(after).toHaveProperty(["packages/c/src/index.ts"], 'export { one } from "./one.ts";\n');
  });

  it("is by the entry a file comes to, where a package has no main one", async () => {
    // Arrange
    const files: Files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": USE,
      [C]: packageIs("c", { exports: { "./deep": "./src/one.ts" } }),
    };

    // Act
    const { after } = await movedWith(files, MOVES, C);

    // Assert
    expect(after["packages/a/src/use.ts"]).toContain('from "c/deep"');
  });
});
