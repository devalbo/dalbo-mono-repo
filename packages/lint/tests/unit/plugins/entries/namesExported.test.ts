/** From bfg-mono-repo's tooling/scripts/tests/lint/namesExported.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { namesOf } from "#tests/helpers/sourceFiles.ts";

/**
 * namesExportedFrom (src/plugins/entries/namesExported.ts): the names a file exports, each to the
 * files in its export chain, following re-exports.
 */

describe("namesExportedFrom, re-exports", () => {
  it("follows export * and named re-exports, recording the chain's files", () => {
    // Act
    const names = namesOf(
      {
        "index.ts": 'export * from "./a.ts";\nexport { c as d } from "./b.ts";\n',
        "a.ts": "export const a = 1;\nexport type A = number;\n",
        "b.ts": "export const c = 2;\n",
      },
      "index.ts",
    );

    // Assert
    expect(names).toStrictEqual([
      { name: "A", files: ["a.ts", "index.ts"] },
      { name: "a", files: ["a.ts", "index.ts"] },
      { name: "d", files: ["b.ts", "index.ts"] },
    ]);
  });

  it("names an export * as namespace", () => {
    // Act
    const names = namesOf(
      { "index.ts": 'export * as ns from "./a.ts";\n', "a.ts": "export const a = 1;\n" },
      "index.ts",
    );

    // Assert
    expect(names).toStrictEqual([{ name: "ns", files: ["index.ts"] }]);
  });
});

describe("namesExportedFrom, by a package's own names", () => {
  it("follows an export * and a named one, types too", () => {
    // Act
    const names = namesOf(
      {
        "src/index.ts":
          'export * from "#src/in/a.ts";\nexport { c as d } from "#src/in/b.ts";\nexport type * from "#src/in/t.ts";\n',
        "src/in/a.ts": "export const a = 1;\n",
        "src/in/b.ts": "export const c = 2;\n",
        "src/in/t.ts": 'export type { T } from "#src/in/b.ts";\nexport const no = 1;\n',
      },
      "src/index.ts",
    );

    // Assert
    expect(names).toStrictEqual([
      { name: "T", files: ["src/in/b.ts", "src/in/t.ts", "src/index.ts"] },
      { name: "a", files: ["src/in/a.ts", "src/index.ts"] },
      { name: "d", files: ["src/in/b.ts", "src/index.ts"] },
    ]);
  });
});

describe("namesExportedFrom, the files it finds", () => {
  it("returns none for a missing file, and skips a star whose target is missing", () => {
    // Arrange
    const held = { "index.ts": 'export * from "./gone.ts";\nexport const kept = 1;\n' };

    // Act, Assert
    expect(namesOf(held, "missing.ts")).toStrictEqual([]);
    expect(namesOf(held, "index.ts")).toStrictEqual([{ name: "kept", files: ["index.ts"] }]);
  });

  it("finds a module with its extension left off, and a folder's index", () => {
    // Act
    const names = namesOf(
      {
        "index.ts": 'export * from "./a";\nexport * from "./view";\nexport * from "./parts";\n',
        "a.ts": "export const a = 1;\n",
        "view.tsx": "export const View = () => null;\n",
        "parts/index.ts": "export const part = 1;\n",
      },
      "index.ts",
    );

    // Assert
    expect(names).toStrictEqual([
      { name: "View", files: ["index.ts", "view.tsx"] },
      { name: "a", files: ["a.ts", "index.ts"] },
      { name: "part", files: ["index.ts", "parts/index.ts"] },
    ]);
  });
});

describe("namesExportedFrom, one name by two routes", () => {
  it("merges the same name from two star re-exports into one chain", () => {
    // Act
    const names = namesOf(
      {
        "index.ts": 'export * from "./a.ts";\nexport * from "./b.ts";\n',
        "a.ts": "export const shared = 1;\n",
        "b.ts": "export const shared = 2;\n",
      },
      "index.ts",
    );

    // Assert
    expect(names).toStrictEqual([{ name: "shared", files: ["a.ts", "b.ts", "index.ts"] }]);
  });

  it("keeps a leaf's names on both routes of a diamond", () => {
    // Act
    const names = namesOf(
      {
        "leaf.ts": "export const shared = 1;\n",
        "left.ts": 'export { shared } from "./leaf.ts";\n',
        "right.ts": 'export { shared } from "./leaf.ts";\n',
        "index.ts":
          'export { shared as L } from "./left.ts";\nexport { shared as R } from "./right.ts";\n',
      },
      "index.ts",
    );

    // Assert
    expect(names).toStrictEqual([
      { name: "L", files: ["index.ts", "leaf.ts", "left.ts"] },
      { name: "R", files: ["index.ts", "leaf.ts", "right.ts"] },
    ]);
  });
});

describe("namesExportedFrom, re-export edges", () => {
  it("keeps a re-export whose local name isn't in the target, and one whose target is missing", () => {
    // Act
    const names = namesOf(
      {
        "index.ts": [
          'export { missing as shown } from "./a.ts";',
          'export { gone } from "./gone.ts";',
          'export { "c-name" as renamed } from "./b.ts";',
        ].join("\n"),
        "a.ts": "export const other = 1;\n",
        "b.ts": 'const c = 2; export { c as "c-name" };\n',
      },
      "index.ts",
    );

    // Assert
    expect(names).toStrictEqual([
      { name: "gone", files: ["index.ts"] },
      { name: "renamed", files: ["b.ts", "index.ts"] },
      { name: "shown", files: ["a.ts", "index.ts"] },
    ]);
  });
});

describe("namesExportedFrom, local declarations", () => {
  it("names local declarations and a string-literal export, and nothing for a pattern or a default", () => {
    // Act
    const names = namesOf(
      {
        "index.ts": [
          "export function fn() { return 1; }",
          "export class Box {}",
          "export type T = number;",
          "export interface I { n: number }",
          "export enum E { A }",
          'const x = 1; export { x as "x-name" };',
          "export const y = 2;",
          "export const { nested } = { nested: 1 };",
          "export default fn;",
        ].join("\n"),
      },
      "index.ts",
    );

    // Assert
    expect(names.map(({ name }) => name)).toStrictEqual([
      "Box",
      "E",
      "I",
      "T",
      "fn",
      "x-name",
      "y",
    ]);
  });

  it("parses a .tsx entry", () => {
    // Act
    const names = namesOf({ "index.tsx": "export const View = () => <p />;\n" }, "index.tsx");

    // Assert
    expect(names).toStrictEqual([{ name: "View", files: ["index.tsx"] }]);
  });
});
