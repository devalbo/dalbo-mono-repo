/** From bfg-mono-repo's tooling/scripts/tests/lint/entryExports.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import type { Manifest } from "#src/codeSmells/rules/manifests.ts";
import { entryExportsOver } from "#src/plugins/entries/entryExports.ts";
import { AT, filesIn } from "#tests/helpers/sourceFiles.ts";

/**
 * entryExports (src/plugins/entries/entryExports.ts): the names a package's exports publish.
 * namesExported.test.ts covers the names each file exports.
 */

const SOURCES = {
  "src/index.ts": "export const main = 1;\nexport const shared = 2;\n",
  "src/testing/index.ts": "export const shared = 3;\nexport const testOnly = 4;\n",
  "src/extra.ts": "export const extra = 5;\n",
  "src/ui.css": "export const notCode = 6;\n",
};

/** What a package at `AT` publishes, its package.json saying `json`. */
const published = (json: Manifest["json"]) =>
  entryExportsOver(filesIn(AT, SOURCES))({ folder: AT, json });

describe("entryExportsOver, mapping", () => {
  it("maps each published name to its package specifier, preferring the main entry", () => {
    // Act
    const map = published({
      name: "@scope/toy",
      exports: {
        "./testing": "./src/testing/index.ts",
        "./extra": "./src/extra.ts",
        ".": "./src/index.ts",
      },
    });

    // Assert
    const main = new Set([`${AT}/src/index.ts`]);
    expect(Object.fromEntries(map)).toStrictEqual({
      main: { specifier: "@scope/toy", files: main },
      shared: { specifier: "@scope/toy", files: main },
      testOnly: {
        specifier: "@scope/toy/testing",
        files: new Set([`${AT}/src/testing/index.ts`]),
      },
      extra: { specifier: "@scope/toy/extra", files: new Set([`${AT}/src/extra.ts`]) },
    });
  });

  it("reads each package once", () => {
    // Arrange
    const manifest = { folder: AT, json: { name: "toy", exports: { ".": "./src/index.ts" } } };
    const entryExportsOf = entryExportsOver(filesIn(AT, SOURCES));

    // Act
    const [first, second] = [entryExportsOf(manifest), entryExportsOf(manifest)];

    // Assert
    expect(first).toBe(second);
    expect(first.size).toBe(2);
  });
});

describe("entryExportsOver, what it publishes nothing for", () => {
  it.each([
    ["a stylesheet", { name: "toy", exports: { "./ui.css": "./src/ui.css" } }],
    ["no name", { exports: { ".": "./src/index.ts" } }],
    ["no exports", { name: "toy" }],
    ["a package.json that isn't JSON", null],
  ])("%s", (_, json) => {
    // Act, Assert
    expect(published(json).size).toBe(0);
  });
});

describe("entryExportsOver, conditions", () => {
  it.each([
    ["default", { default: "./src/extra.ts" }],
    ["types", { types: "./src/extra.ts" }],
    ["nested", { import: { types: "./src/extra.ts", default: "./src/extra.ts" } }],
    ["a list", [{ default: "./src/extra.ts" }]],
  ])("reads a target by its conditions: %s", (_, target) => {
    // Act, Assert
    expect([...published({ name: "toy", exports: { ".": target } }).keys()]).toStrictEqual([
      "extra",
    ]);
  });
});
