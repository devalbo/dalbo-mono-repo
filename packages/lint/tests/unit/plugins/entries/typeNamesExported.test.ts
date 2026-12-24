/** From bfg-mono-repo's tooling/scripts/tests/lint/typeNamesExported.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { clearEntryExportsCache, namesExportedFrom } from "#src/lint/entries/entryExports.ts";
import { folderWith } from "#tests/folderWith.ts";

/**
 * An `export type *` in an entry (src/lint/entries/namesExported.ts, typeNamesExported.ts;
 * clanker-ee's finding, 2026-11-15): it exports only its module's type names for a value's use, so
 * a test may import the module's values by its own path.
 */

const namesOf = (file: string): string[] =>
  [...namesExportedFrom(file, new Set<string>()).keys()].toSorted();

describe("namesExportedFrom, through an export type *", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("names the module's types, every way a name is one, and none of its values, nor a value it re-exports as a type", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export type * from "./moves.ts";\nexport * from "./values.ts";\n',
      "moves.ts": [
        "export type Alias = number;",
        "export interface Shape { readonly a: number }",
        "type Local = string;",
        "export type { Local };",
        "const hidden = 1;",
        "export { type hidden as Marked };",
        "export const sessionMovesOf = () => 1;",
        'export { Deep, deepValue } from "./deep.ts";',
        'export type { Deep as Again } from "./deep.ts";',
        'export { "string-name" as Named } from "./deep.ts";',
        'export { Gone } from "./missing.ts";',
        'export * from "./star.tsx";',
        'export type * from "./typed.ts";',
        'export * as spaced from "./star.tsx";',
        'export * from "./missing.ts";',
        'export type * from "./missing.ts";',
      ].join("\n"),
      "deep.ts":
        'export type Deep = string;\nexport const deepValue = 2;\ntype D2 = 1;\nexport { type D2 as "string-name" };\n',
      "star.tsx": "export interface Starred { readonly b: string }\nexport const starValue = 3;\n",
      "typed.ts": "export const typedValue = 4;\n",
      "values.ts": "export const plain = 5;\n",
    });

    // Act, Assert
    expect(namesOf(join(root, "index.ts"))).toStrictEqual([
      "Again",
      "Alias",
      "Deep",
      "Local",
      "Marked",
      "Named",
      "Shape",
      "Starred",
      "plain",
    ]);
  });
});

describe("namesExportedFrom, through an export type * over a cycle", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("follows a cycle of type re-exports without looping", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export type * from "./a.ts";\n',
      "a.ts": 'export { B } from "./b.ts";\nexport type A = 1;\n',
      "b.ts": 'export { A } from "./a.ts";\nexport type B = 2;\n',
    });

    // Act, Assert
    expect(namesOf(join(root, "index.ts"))).toStrictEqual(["A", "B"]);
  });
});
