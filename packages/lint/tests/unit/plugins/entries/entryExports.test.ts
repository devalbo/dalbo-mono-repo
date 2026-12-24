/** From bfg-mono-repo's tooling/scripts/tests/lint/entryExports.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  clearEntryExportsCache,
  codeEntriesIn,
  entryExportsCached,
  entryExportsIn,
} from "#src/lint/entries/entryExports.ts";
import { folderWith } from "#tests/folderWith.ts";

/**
 * entryExports (src/lint/entries/entryExports.ts): names a package's exports publish, and whether a
 * test's relative import lands under src. namesExported.test.ts covers the names each file
 * exports.
 */

const toyPackage = (): string =>
  folderWith({
    "package.json": JSON.stringify({
      name: "@brute-force-games/toy",
      exports: {
        ".": "./src/index.ts",
        "./testing": "./src/testing/index.ts",
        "./extra": "./src/extra.ts",
      },
    }),
    "src/index.ts": "export const main = 1;\nexport const shared = 2;\n",
    "src/testing/index.ts": "export const shared = 3;\nexport const testOnly = 4;\n",
    "src/extra.ts": "export const extra = 5;\n",
  });

describe("entryExportsIn, mapping", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("maps each published name to its package specifier, preferring the main entry", () => {
    // Arrange
    const root = toyPackage();

    // Act
    const map = entryExportsIn(root);

    // Assert
    expect(map.get("main")).toStrictEqual({
      specifier: "@brute-force-games/toy",
      files: new Set([join(root, "src/index.ts")]),
    });
    expect(map.get("shared")).toStrictEqual({
      specifier: "@brute-force-games/toy",
      files: new Set([join(root, "src/index.ts")]),
    });
    expect(map.get("testOnly")).toStrictEqual({
      specifier: "@brute-force-games/toy/testing",
      files: new Set([join(root, "src/testing/index.ts")]),
    });
    expect(map.get("extra")).toStrictEqual({
      specifier: "@brute-force-games/toy/extra",
      files: new Set([join(root, "src/extra.ts")]),
    });
  });

  it("caches by package folder", () => {
    // Arrange
    const root = folderWith({
      "package.json": JSON.stringify({
        name: "@brute-force-games/cached",
        exports: { ".": "./src/index.ts" },
      }),
      "src/index.ts": "export const once = 1;\n",
    });

    // Act
    const first = entryExportsCached(root);
    const second = entryExportsCached(root);

    // Assert
    expect(first).toBe(second);
    expect(first.get("once")?.specifier).toBe("@brute-force-games/cached");
  });
});

describe("entryExportsIn, refusals", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("skips asset exports and a package with no name or exports", () => {
    // Arrange
    const withCss = folderWith({
      "package.json": JSON.stringify({
        name: "@brute-force-games/styled",
        exports: { "./ui.css": "./src/ui.css", ".": "./src/index.ts" },
      }),
      "src/index.ts": "export const ok = 1;\n",
      "src/ui.css": "/* empty */\n",
    });
    const nameless = folderWith({ "package.json": "{}" });
    const unreadable = folderWith({ "package.json": "{ not json" });
    const jsonNull = folderWith({ "package.json": "null" });

    // Act / Assert
    expect(entryExportsIn(withCss).get("ok")?.specifier).toBe("@brute-force-games/styled");
    expect(entryExportsIn(nameless).size).toBe(0);
    expect(entryExportsIn(unreadable).size).toBe(0);
    expect(entryExportsIn(jsonNull).size).toBe(0);
  });
});

describe("entryExportsIn, conditions", () => {
  afterEach(() => {
    clearEntryExportsCache();
  });

  it("reads conditional export targets, including nested conditions", () => {
    // Arrange
    const viaDefault = folderWith({
      "package.json": JSON.stringify({
        name: "@brute-force-games/defs",
        exports: { ".": { default: "./src/index.ts" } },
      }),
      "src/index.ts": "export const viaDefault = 1;\n",
    });
    const viaTypes = folderWith({
      "package.json": JSON.stringify({
        name: "@brute-force-games/types-only",
        exports: { ".": { types: "./src/index.ts" } },
      }),
      "src/index.ts": "export type Only = number;\n",
    });
    const nested = folderWith({
      "package.json": JSON.stringify({
        name: "@brute-force-games/nested",
        exports: {
          ".": { import: { types: "./src/index.ts", default: "./src/index.ts" } },
        },
      }),
      "src/index.ts": "export const nested = 1;\n",
    });
    const arrayTarget = folderWith({
      "package.json": JSON.stringify({
        name: "@brute-force-games/arrayed",
        exports: { ".": [{ default: "./src/index.ts" }] },
      }),
      "src/index.ts": "export const arrayed = 1;\n",
    });

    // Act / Assert
    expect(entryExportsIn(viaDefault).get("viaDefault")?.specifier).toBe("@brute-force-games/defs");
    expect(entryExportsIn(viaTypes).get("Only")?.specifier).toBe("@brute-force-games/types-only");
    expect(entryExportsIn(nested).get("nested")?.specifier).toBe("@brute-force-games/nested");
    expect(entryExportsIn(arrayTarget).get("arrayed")?.specifier).toBe(
      "@brute-force-games/arrayed",
    );
  });
});

describe("codeEntriesIn", () => {
  it("lists no entry for a package that publishes none", () => {
    // Arrange
    const folder = folderWith({ "package.json": JSON.stringify({ name: "@brute-force-games/x" }) });

    // Act, Assert
    expect(codeEntriesIn(folder)).toStrictEqual([]);
  });
});
