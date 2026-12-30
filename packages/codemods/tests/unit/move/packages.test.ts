import { describe, expect, it } from "vitest";
import type { Files } from "#tests/helpers/onFiles.ts";
import { movedWith, packageIs } from "#tests/helpers/onPackages.ts";

/** slice-064b, Design 5: each package's `package.json`, once files have moved. */

const A = "packages/a/package.json";
const C = "packages/c/package.json";
const FROM = "packages/a/src/one.ts";
const ONE = "export const one = 1;\n";
const TIDY: Files = {
  "node_modules/tidy/package.json": JSON.stringify({ name: "tidy", types: "index.d.ts" }),
  "node_modules/tidy/index.d.ts": "export declare const tidy: (text: string) => string;\n",
};
const TIDIED = 'import { tidy } from "tidy";\nexport const one = tidy("1");\n';
const BOTH =
  'import { tidy } from "tidy";\nimport { neat } from "neat";\nexport const one = tidy(neat);\n';
const NEAT: Files = {
  ...TIDY,
  "node_modules/neat/package.json": JSON.stringify({ name: "neat", types: "index.d.ts" }),
  "node_modules/neat/index.d.ts": "export declare const neat: string;\n",
};

const LISTS = [
  { from: FROM, to: "packages/c/src/one.ts", list: "dependencies" },
  { from: "packages/a/tests/one.ts", to: "packages/c/tests/one.ts", list: "devDependencies" },
];

describe("what a package comes to depend on", () => {
  it.each(LISTS)("is at the version the old one has, in $list", async ({ from, to, list }) => {
    // Arrange
    const files = {
      ...TIDY,
      [from]: TIDIED,
      [A]: packageIs("a", { dependencies: { tidy: "1.2.3" } }),
      [C]: packageIs("c", { license: "none" }),
    };

    // Act
    const { report, left } = await movedWith(files, [{ from, to }], C);

    // Assert
    expect(left).toStrictEqual({
      name: "c",
      type: "module",
      imports: { "#src/*": "./src/*" },
      exports: { ".": "./src/index.ts" },
      license: "none",
      [list]: { tidy: "1.2.3" },
    });
    expect(report.packages).toStrictEqual([
      {
        package: "packages/c",
        dependsOn: [{ name: "tidy", in: list, ours: false }],
        entries: [],
        gives: [],
      },
    ]);
  });
});

describe("what a package had already", () => {
  it("goes from its devDependencies, where its code needs it now", async () => {
    // Arrange
    const files = {
      ...TIDY,
      [FROM]: TIDIED,
      [A]: packageIs("a", { devDependencies: { tidy: "1.2.3" } }),
      [C]: packageIs("c", { devDependencies: { other: "1.0.0", tidy: "1.2.3" } }),
    };

    // Act
    const { left } = await movedWith(files, [{ from: FROM, to: "packages/c/src/one.ts" }], C);

    // Assert
    expect(left).toMatchObject({
      dependencies: { tidy: "1.2.3" },
      devDependencies: { other: "1.0.0" },
    });
    expect(left).not.toHaveProperty("devDependencies.tidy");
  });

  it("is nothing where it has it already, or only the root does", async () => {
    // Arrange
    const files = { ...TIDY, [FROM]: TIDIED, "packages/a/src/two.ts": ONE };
    const had = { ...files, [C]: packageIs("c", { dependencies: { tidy: "1.0.0" } }) };
    const moves = [{ from: FROM, to: "packages/c/src/one.ts" }];

    // Act
    const [roots, its] = await Promise.all([movedWith(files, moves, C), movedWith(had, moves, C)]);

    // Assert
    expect(roots.report.packages).toStrictEqual([]);
    expect(its.left).toHaveProperty("dependencies", { tidy: "1.0.0" });
  });
});

describe("what a package needs", () => {
  it("is in order, among what it had", async () => {
    // Arrange
    const files = {
      ...NEAT,
      [FROM]: BOTH,
      [A]: packageIs("a", { dependencies: { tidy: "1.2.3", neat: "2.0.0" } }),
      [C]: packageIs("c", { dependencies: { other: "1.0.0" } }),
    };

    // Act
    const { report, left } = await movedWith(
      files,
      [{ from: FROM, to: "packages/c/src/one.ts" }],
      C,
    );

    // Assert
    expect(JSON.stringify(left)).toContain(
      '"dependencies":{"neat":"2.0.0","other":"1.0.0","tidy":"1.2.3"}',
    );
    expect(report.packages[0]?.dependsOn.map(({ name }) => name)).toStrictEqual(["neat", "tidy"]);
  });
});

const GIVES = [
  { title: "one file", exports: "./src/index.ts" },
  {
    title: "a file for each condition",
    exports: { ".": { types: "./src/index.ts", default: "./src/index.ts" } },
  },
];

describe("a package.json, however its package gives and needs", () => {
  it.each(GIVES)("is followed where it gives $title", async ({ exports }) => {
    // Arrange
    const files = { "packages/c/src/index.ts": ONE, [C]: packageIs("c", { exports }) };
    const moves = [{ from: "packages/c/src/index.ts", to: "packages/c/src/deep/index.ts" }];

    // Act
    const { left } = await movedWith(files, moves, C);

    // Assert
    expect(JSON.stringify(left)).toContain(
      JSON.stringify({ exports }).slice(1, -1).replaceAll("./src/index.ts", "./src/deep/index.ts"),
    );
  });
});
