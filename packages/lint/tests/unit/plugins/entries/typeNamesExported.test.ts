/** From bfg-mono-repo's tooling/scripts/tests/lint/typeNamesExported.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { namesOf } from "#tests/helpers/sourceFiles.ts";

/**
 * An `export type *` in an entry (src/plugins/entries/namesExported.ts, typeNamesExported.ts): it
 * exports only its module's type names for a value's use, so a test may import the module's values
 * by its own path.
 */

describe("namesExportedFrom, through an export type *", () => {
  it("names the module's types, every way a name is one, and none of its values, nor a value it re-exports as a type", () => {
    // Act
    const names = namesOf(
      {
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
        "star.tsx":
          "export interface Starred { readonly b: string }\nexport const starValue = 3;\n",
        "typed.ts": "export const typedValue = 4;\n",
        "values.ts": "export const plain = 5;\n",
      },
      "index.ts",
    );

    // Assert
    expect(names.map(({ name }) => name)).toStrictEqual([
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
  it("follows a cycle of type re-exports without looping", () => {
    // Act
    const names = namesOf(
      {
        "index.ts": 'export type * from "./a.ts";\n',
        "a.ts": 'export { B } from "./b.ts";\nexport type A = 1;\n',
        "b.ts": 'export { A } from "./a.ts";\nexport type B = 2;\n',
      },
      "index.ts",
    );

    // Assert
    expect(names.map(({ name }) => name)).toStrictEqual(["A", "B"]);
  });
});

describe("an export type * onto files that export each other", () => {
  it.each([
    [
      "each all of the other's",
      {
        "index.ts": 'export type * from "./a.ts";\n',
        "a.ts": 'export * from "./b.ts";\nexport type A = 1;\n',
        "b.ts": 'export * from "./a.ts";\nexport type B = 1;\n',
      },
      ["A", "B"],
    ],
    [
      "each the other's types",
      {
        "index.ts": 'export type * from "./a.ts";\nexport type I = 1;\n',
        "a.ts": 'export type * from "./index.ts";\nexport type A = 1;\n',
      },
      ["A", "I"],
    ],
  ])("comes to an end, with every name: %s", (_what, held, names) => {
    // Act
    const found = namesOf(held, "index.ts");

    // Assert
    expect(found.map(({ name }) => name)).toStrictEqual(names);
  });
});
