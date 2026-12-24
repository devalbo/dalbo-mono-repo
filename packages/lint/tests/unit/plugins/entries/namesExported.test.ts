/** From bfg-mono-repo's tooling/scripts/tests/lint/namesExported.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { clearEntryExportsCache, namesExportedFrom } from "#src/lint/entries/entryExports.ts";
import { folderWith } from "#tests/folderWith.ts";

/**
 * namesExportedFrom (src/lint/entries/namesExported.ts, through entryExports.ts): the names a file
 * exports, each to the files in its export chain, following re-exports.
 */

const namesOf = (file: string): string[] =>
  [...namesExportedFrom(file, new Set<string>()).keys()].toSorted();

describe("namesExportedFrom, re-exports", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("follows export * and named re-exports, recording the chain's files", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export * from "./a.ts";\nexport { c as d } from "./b.ts";\n',
      "a.ts": "export const a = 1;\nexport type A = number;\n",
      "b.ts": "export const c = 2;\n",
    });
    const index = join(root, "index.ts");

    // Act
    const names = namesExportedFrom(index, new Set<string>());

    // Assert
    expect([...names.keys()].toSorted()).toStrictEqual(["A", "a", "d"]);
    expect(names.get("a")).toStrictEqual(new Set([join(root, "a.ts"), index]));
    expect(names.get("d")).toStrictEqual(new Set([join(root, "b.ts"), index]));
  });

  it("names an export * as namespace", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export * as ns from "./a.ts";\n',
      "a.ts": "export const a = 1;\n",
    });

    // Act
    const names = namesExportedFrom(join(root, "index.ts"), new Set<string>());

    // Assert
    expect([...names.keys()]).toStrictEqual(["ns"]);
  });

  it("returns none for a missing file, and skips a star whose target is missing", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export * from "./gone.ts";\nexport const kept = 1;\n',
    });

    // Act / Assert
    expect(namesOf(join(root, "missing.ts"))).toStrictEqual([]);
    expect(namesOf(join(root, "index.ts"))).toStrictEqual(["kept"]);
  });
});

describe("namesExportedFrom, merged stars", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("merges the same name from two star re-exports into one chain", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export * from "./a.ts";\nexport * from "./b.ts";\n',
      "a.ts": "export const shared = 1;\n",
      "b.ts": "export const shared = 2;\n",
    });
    const index = join(root, "index.ts");

    // Act
    const names = namesExportedFrom(index, new Set<string>());

    // Assert
    expect(names.get("shared")).toStrictEqual(
      new Set([index, join(root, "a.ts"), join(root, "b.ts")]),
    );
  });

  it("keeps a leaf's names on both routes of a diamond", () => {
    // Arrange: left and right both re-export leaf; index takes both routes
    const root = folderWith({
      "leaf.ts": "export const shared = 1;\n",
      "left.ts": 'export { shared } from "./leaf.ts";\n',
      "right.ts": 'export { shared } from "./leaf.ts";\n',
      "index.ts":
        'export { shared as L } from "./left.ts";\nexport { shared as R } from "./right.ts";\n',
    });
    const index = join(root, "index.ts");
    const leaf = join(root, "leaf.ts");

    // Act
    const names = namesExportedFrom(index, new Set<string>());

    // Assert
    expect(names.get("L")).toStrictEqual(new Set([index, join(root, "left.ts"), leaf]));
    expect(names.get("R")).toStrictEqual(new Set([index, join(root, "right.ts"), leaf]));
  });
});

describe("namesExportedFrom, re-export edges", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("keeps a re-export whose local name isn't in the target, and one whose target is missing", () => {
    // Arrange
    const root = folderWith({
      "index.ts": [
        'export { missing as shown } from "./a.ts";',
        'export { gone } from "./gone.ts";',
        'export { "c-name" as renamed } from "./b.ts";',
      ].join("\n"),
      "a.ts": "export const other = 1;\n",
      "b.ts": 'const c = 2; export { c as "c-name" };\n',
    });
    const index = join(root, "index.ts");

    // Act
    const names = namesExportedFrom(index, new Set<string>());

    // Assert
    expect(names.get("shown")).toStrictEqual(new Set([index, join(root, "a.ts")]));
    expect(names.get("gone")).toStrictEqual(new Set([index]));
    expect(names.get("renamed")).toStrictEqual(new Set([index, join(root, "b.ts")]));
  });
});

describe("namesExportedFrom, local declarations", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("names local declarations and a string-literal export", () => {
    // Arrange
    const root = folderWith({
      "index.ts": [
        "export function fn() { return 1; }",
        "export class Box {}",
        "export type T = number;",
        "export interface I { n: number }",
        "export enum E { A }",
        'const x = 1; export { x as "x-name" };',
        "export const y = 2;",
        "export const { nested } = { nested: 1 };",
      ].join("\n"),
    });

    // Act
    const names = namesExportedFrom(join(root, "index.ts"), new Set<string>());

    // Assert
    const named = ["fn", "Box", "T", "I", "E", "x-name", "y", "nested"].filter((name) =>
      names.has(name),
    );

    expect(named).toStrictEqual(["fn", "Box", "T", "I", "E", "x-name", "y"]);
  });

  it("parses a .tsx entry", () => {
    // Arrange
    const root = folderWith({
      "index.tsx": "export const View = () => null;\n",
    });

    // Act
    const names = namesExportedFrom(join(root, "index.tsx"), new Set<string>());

    // Assert
    expect([...names.keys()]).toStrictEqual(["View"]);
  });
});
