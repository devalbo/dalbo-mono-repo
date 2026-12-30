import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { type RepoPath, repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import type { CodemodAround } from "#src/codemod.contract.ts";
import { moveAskedSchema, movedReportSchema } from "#src/moving.contract.ts";
import type { MoveCase } from "#tests/helpers/moveCases.ts";
import type { Files, Source } from "#tests/helpers/onFiles.ts";
import { movingWorkspace } from "#tests/helpers/onMoving.ts";

/** slice-064b, Designs 5, 7 and 8: each package's `package.json`, its entries and the approved lists, once files have moved. */

const A = "packages/a/package.json";
const C = "packages/c/package.json";
const FROM = "packages/a/src/one.ts";
const ONE = "export const one = 1;\n";
const USE = 'import { one } from "./one.ts";\nexport const use = one;\n';
const TIDY: Files = {
  "node_modules/tidy/package.json": JSON.stringify({ name: "tidy", types: "index.d.ts" }),
  "node_modules/tidy/index.d.ts": "export declare const tidy: (text: string) => string;\n",
};
const TIDIED = 'import { tidy } from "tidy";\nexport const one = tidy("1");\n';
const IMPORTS = { "#src/*": "./src/*" };

const jsonAt = async (root: CodemodAround["root"], path: RepoPath) =>
  JSON.parse(await readFile(join(root, path), "utf8"));

/** What a move said, and a `package.json` or a list as it left it. */
const movedWith = async (files: Files, moves: MoveCase["moves"], path: Source) => {
  const { root, run } = await movingWorkspace(files);
  const { answer, after } = await run(moveAskedSchema.parse({ codemod: "move", moves }));
  const left = await jsonAt(root, repoPathSchema.parse(path));
  return { report: movedReportSchema.parse(answer), left, after };
};

const packageIs = (name: Source, more: Readonly<Record<Source, unknown>>): Source =>
  `${JSON.stringify({ name, type: "module", imports: IMPORTS, exports: { ".": "./src/index.ts" }, ...more }, null, 2)}\n`;

describe("what a package comes to depend on", () => {
  it.each([
    { from: FROM, to: "packages/c/src/one.ts", list: "dependencies" },
    { from: "packages/a/tests/one.ts", to: "packages/c/tests/one.ts", list: "devDependencies" },
  ])("is at the version the old one has, in $list", async ({ from, to, list }) => {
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
      ...JSON.parse(packageIs("c", {})),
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

describe("a package with two entries", () => {
  const TWO = packageIs("c", { exports: { ".": "./src/index.ts", "./made": "./src/made.ts" } });

  it("is asked by the one a file has gone to, and the main one doesn't give it", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "packages/a/src/use.ts": USE,
      "packages/c/src/index.ts": "export const other = 0;\n",
      [C]: TWO,
    };

    // Act
    const { report, after } = await movedWith(
      files,
      [{ from: FROM, to: "packages/c/src/made.ts" }],
      A,
    );

    // Assert
    const [into] = report.packages.filter((each) => each.package === "packages/c");
    expect(into).toMatchObject({
      entries: [{ entry: "./made", file: "packages/c/src/made.ts" }],
      gives: [],
    });
    expect(after["packages/a/src/use.ts"]).toBe(USE.replace("./one.ts", "c/made"));
    expect(after["packages/c/src/index.ts"]).toBe("export const other = 0;\n");
  });

  it("has a new one for what's in its shared-test, which that alone gives", async () => {
    // Arrange
    const files = {
      [FROM]: ONE,
      "packages/a/tests/use.test.ts": USE.replace("./one.ts", "#src/one.ts"),
      "packages/c/src/index.ts": "export const other = 0;\n",
    };

    // Act
    const { left, after } = await movedWith(
      files,
      [{ from: FROM, to: "packages/c/shared-test/one.ts" }],
      C,
    );

    // Assert
    expect(left).toHaveProperty("exports", {
      ".": "./src/index.ts",
      "./shared-test": "./shared-test/index.ts",
    });
    expect(after["packages/c/shared-test/index.ts"]).toBe('export { one } from "./one.ts";\n');
    expect(after["packages/a/tests/use.test.ts"]).toBe(USE.replace("./one.ts", "c/shared-test"));
  });

  it("keeps an entry whose file moves within the package, at its new place", async () => {
    // Arrange
    const files = { "packages/c/src/made.ts": ONE, [C]: TWO };

    // Act
    const { left } = await movedWith(
      files,
      [{ from: "packages/c/src/made.ts", to: "packages/c/src/deep/made.ts" }],
      C,
    );

    // Assert
    expect(left).toHaveProperty("exports", {
      ".": "./src/index.ts",
      "./made": "./src/deep/made.ts",
    });
  });
});

describe("a list that's kept by folder", () => {
  const LIST = "folder-sizes.approved.json";
  const listOf = (folder: Source) => ({ rows: [{ folder, most: 14 }], forGood: [] });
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

describe("a package.json, however its package gives and needs", () => {
  const two =
    'import { tidy } from "tidy";\nimport { neat } from "neat";\nexport const one = tidy(neat);\n';
  const NEAT: Files = {
    ...TIDY,
    "node_modules/neat/package.json": JSON.stringify({ name: "neat", types: "index.d.ts" }),
    "node_modules/neat/index.d.ts": "export declare const neat: string;\n",
  };

  it("has what it needs in order, among what it had", async () => {
    // Arrange
    const files = {
      ...NEAT,
      [FROM]: two,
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
    expect(Object.keys(left.dependencies)).toStrictEqual(["neat", "other", "tidy"]);
    expect(report.packages[0]?.dependsOn.map(({ name }) => name)).toStrictEqual(["neat", "tidy"]);
  });

  it.each([
    { title: "one file", exports: "./src/index.ts" },
    {
      title: "a file for each condition",
      exports: { ".": { types: "./src/index.ts", default: "./src/index.ts" } },
    },
  ])("is followed where it gives $title", async ({ exports }) => {
    // Arrange
    const files = { "packages/c/src/index.ts": ONE, [C]: packageIs("c", { exports }) };
    const moves = [{ from: "packages/c/src/index.ts", to: "packages/c/src/deep/index.ts" }];

    // Act
    const { left } = await movedWith(files, moves, C);

    // Assert
    expect(JSON.stringify(left.exports)).toBe(
      JSON.stringify(exports).replaceAll("./src/index.ts", "./src/deep/index.ts"),
    );
  });
});

describe("a list that's rows alone", () => {
  it("has a file's row at its new place, and one that's kept by neither as it was", async () => {
    // Arrange
    const rows = (file: Source) => [{ file }, { rule: "a rule of its own" }];
    const files = { [FROM]: ONE, "own.approved.json": JSON.stringify(rows(FROM)) };
    const to = "packages/a/src/deep/one.ts";

    // Act
    const { left, report } = await movedWith(files, [{ from: FROM, to }], "own.approved.json");

    // Assert
    expect(left).toStrictEqual(rows(to));
    expect(report.rows).toStrictEqual([{ list: "own.approved.json", file: FROM, to, most: null }]);
  });
});
