import { describe, expect, it } from "vitest";
import { moveAskedSchema } from "#src/moving.contract.ts";
import { runMoving } from "#src/run/runMoving.ts";
import type { Source } from "#tests/helpers/onFiles.ts";
import { madeRepo, type Written } from "#tests/unit/helpers/repo.ts";

/** Two moves between packages, by what `exports` and `shared-test/` ask of them (slice-064b, Designs 4 and 7). */

const TSCONFIG = JSON.stringify({
  compilerOptions: { module: "nodenext", target: "esnext", allowImportingTsExtensions: true },
  include: ["**/*.ts"],
});

/** A package, whose main entry has a type's file and a program's. */
const packageOf = (name: Source): readonly Written[] => [
  [
    `packages/${name}/package.json`,
    JSON.stringify({
      name,
      type: "module",
      exports: { ".": { types: "./src/index.d.ts", default: "./src/index.ts" } },
      imports: { "#src/*": "./src/*", "#shared-test/*": "./shared-test/*" },
    }),
  ],
  [`packages/${name}/tsconfig.json`, TSCONFIG],
];
const TWO: readonly Written[] = [...packageOf("a"), ...packageOf("c")];

interface Move {
  readonly from: Source;
  readonly to: Source;
}

/** A repo with `files`, once `moves` are made. */
const movedIn = async (files: readonly Written[], moves: readonly Move[]) => {
  const repo = madeRepo([...TWO, ...files], []);
  const asked = moveAskedSchema.parse({ codemod: "move", moves });
  const answer = await runMoving(asked, "writes", repo);
  return { answer, repo };
};

describe("a file that exports names for one condition", () => {
  it("is refused a move out of its package, as the main one's is", async () => {
    // Act
    const { answer } = await movedIn(
      [["packages/a/src/index.d.ts", "export declare const one: 1;\n"]],
      [{ from: "packages/a/src/index.d.ts", to: "packages/c/src/one.d.ts" }],
    );

    // Assert
    expect(answer).toStrictEqual({ refused: "is-an-entry", files: ["packages/a/src/index.d.ts"] });
  });
});

describe("a test that moves with what it's shared", () => {
  it("takes it by the file, in its new package's shared-test", async () => {
    // Act
    const { repo } = await movedIn(
      [
        ["packages/a/src/one.ts", "export const one = 1;\n"],
        ["packages/a/src/index.ts", 'export { one } from "./one.ts";\n'],
        ["packages/a/tests/one.test.ts", 'import { one } from "a";\nexport const tried = one;\n'],
      ],
      [
        { from: "packages/a/src/one.ts", to: "packages/c/shared-test/one.ts" },
        { from: "packages/a/tests/one.test.ts", to: "packages/c/tests/one.test.ts" },
      ],
    );

    // Assert
    expect(repo.textOf("packages/c/tests/one.test.ts")).toBe(
      'import { one } from "#shared-test/one.ts";\nexport const tried = one;\n',
    );
  });
});

describe("a package a move can't read", () => {
  it("is said, by its package.json and what's missing, where it has no name", async () => {
    // Act
    const moving = movedIn(
      [
        ["packages/d/package.json", "{}"],
        ["packages/a/src/one.ts", "export const one = 1;\n"],
      ],
      [{ from: "packages/a/src/one.ts", to: "packages/a/src/two.ts" }],
    );

    // Assert
    await expect(moving).rejects.toThrow("packages/d/package.json: a move can't read its name");
  });
});

describe("an entry that's built, and isn't among the sources", () => {
  it("is asked for what it gave before, since whose its names are can't be told", async () => {
    // Arrange
    const built = JSON.stringify({ name: "d", exports: "./dist/index.js" });

    // Act
    const { repo } = await movedIn(
      [
        ["packages/d/package.json", built],
        ["packages/a/src/one.ts", 'import { far } from "d";\nexport const one = far;\n'],
      ],
      [{ from: "packages/a/src/one.ts", to: "packages/c/src/one.ts" }],
    );

    // Assert
    expect(repo.textOf("packages/c/src/one.ts")).toBe(
      'import { far } from "d";\nexport const one = far;\n',
    );
  });
});

describe("a folder whose name only begins as src does", () => {
  it("isn't given by the package's index, so what's there can't be imported from outside", async () => {
    // Act
    const { answer } = await movedIn(
      [
        ["packages/a/src/one.ts", "export const one = 1;\n"],
        ["packages/a/src/uses.ts", 'import { one } from "./one.ts";\nexport const two = one;\n'],
      ],
      [{ from: "packages/a/src/one.ts", to: "packages/c/src-old/one.ts" }],
    );

    // Assert
    const places = [{ file: "packages/a/src/uses.ts", line: 1, why: "in-tests-or-bin" }];
    expect(answer).toStrictEqual({ refused: "cant-be-given", places });
  });
});
