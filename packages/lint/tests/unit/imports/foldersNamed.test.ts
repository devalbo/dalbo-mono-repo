import { shownWords } from "dalbo-brands";
import { filePathSchema } from "dalbo-facts";
import { describe, expect, it } from "vitest";
import { conventionsSchema } from "#src/convention/conventions.contract.ts";
import { foldersNamed } from "#src/imports/foldersNamed.ts";
import { portsOver } from "./given.ts";

const PATHS = ["packages/a/src/x.ts", "packages/a/bin/x.ts", "packages/a/other/x.ts", "tests/y.ts"];
const SRC = '"#src/*.ts": "./src/*.ts"';
const BIN = '"#bin/*.ts": "./bin/*.ts"';

const NAMED = ["src", "tests", "bin"].map((folder) => shownWords(folder));

/** What's said of the package at `folder`, its package.json so, where the repo names `namedFolders`. */
const saidOf = (
  folder: "packages/a" | "." | "none",
  manifest: Parameters<typeof shownWords>[0],
  namedFolders: readonly ReturnType<typeof shownWords>[],
) =>
  foldersNamed(
    conventionsSchema.parse({
      tsconfigs: ["tsconfig.base.json"],
      include: null,
      sharedTasks: [],
      tests: [],
      testFilesEnd: null,
      namedFolders,
    }),
    [filePathSchema.parse(folder)],
    {
      paths: PATHS.map((path) => filePathSchema.parse(path)),
      readText: portsOver({ "packages/a/package.json": manifest, "package.json": manifest }, {})
        .readText,
    },
  ).map(({ kind, words }) => `${kind}: ${words}`);

describe("a package's names for its folders", () => {
  it("are right where each folder it has has its own, and no other does", () => {
    // Act
    const said = saidOf("packages/a", `{ "imports": { ${BIN}, ${SRC} } }`, NAMED);

    // Assert
    expect(said).toStrictEqual([]);
  });

  it.each([
    ["one that's missing", `{ "imports": { ${SRC} } }`, [`has no ${BIN}`]],
    ["both, with no names at all", "{}", [`has no ${SRC}`, `has no ${BIN}`]],
    [
      "a folder it hasn't",
      `{ "imports": { ${SRC}, ${BIN}, "#tests/*.ts": "./tests/*.ts" } }`,
      ['has "#tests/*.ts": "./tests/*.ts", and no such folder'],
    ],
    [
      "one that goes elsewhere",
      `{ "imports": { ${SRC}, "#bin/*.ts": "./src/*.ts" } }`,
      [`has no ${BIN}`, 'has "#bin/*.ts": "./src/*.ts", and no such folder'],
    ],
    ["a package.json that can't be read", "{", ["packages/a/package.json"]],
  ])("are refused: %s", (_what, manifest, words) => {
    // Act
    const said = saidOf("packages/a", manifest, NAMED);

    // Assert
    expect(said).toHaveLength(words.length);
    expect(words.filter((each) => !said.join("\n").includes(each))).toStrictEqual([]);
    expect(said.filter((each) => !each.startsWith("names: ✗ "))).toStrictEqual([]);
  });
});

describe("a package's names for its folders, elsewhere", () => {
  it("are the root's own, in a repo that's one package", () => {
    // Act
    const said = saidOf(".", "{}", NAMED);

    // Assert
    expect(said).toStrictEqual([
      'names: ✗ package.json: its "imports" has no "#tests/*.ts": "./tests/*.ts"',
    ]);
  });

  it("are none in a folder with no package.json, and none of these folders", () => {
    // Act
    const said = saidOf("none", "{}", NAMED);

    // Assert
    expect(said).toStrictEqual([]);
  });

  it("aren't looked at where the repo names no folder", () => {
    // Act
    const said = saidOf("packages/a", "{}", []);

    // Assert
    expect(said).toStrictEqual([]);
  });
});
