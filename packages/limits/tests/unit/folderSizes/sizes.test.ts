import { describe, expect, it } from "vitest";
import { folderSizesOf, packagesIn } from "../../../src/folderSizes/sizes.ts";
import { repoPathSchema } from "../../../src/report.ts";
import { pathsOf } from "../../helpers/fakePorts.ts";
import type { Words } from "#tests/helpers/written.ts";

/** folder-sizes' measure (src/folderSizes/sizes.ts; slice-017, Design 3). */

const pkg = (folder: Words, limit = 12) => ({ folder: repoPathSchema.parse(folder), limit });

describe("the packages folder-sizes holds", () => {
  it("are the folders with a package.json, but the root, fixtures' and the archive's", () => {
    // Arrange
    const paths = pathsOf(
      "package.json",
      "packages/a/package.json",
      "packages/a/tests/fixtures/broken/package.json",
      "archive/dalbo/package.json",
      "archive/brands/package.json",
      "packages/a/src/x.ts",
    );

    // Act, Assert
    expect(packagesIn(paths)).toStrictEqual(pathsOf("packages/a"));
  });
});

describe("a folder's size", () => {
  it("counts its files and its folders, each once, in src/ and tests/ alone", () => {
    // Arrange
    const paths = pathsOf(
      "p/package.json",
      "p/src/a.ts",
      "p/src/b.ts",
      "p/src/inner/c.ts",
      "p/src/inner/d.ts",
      "p/tests/a.test.ts",
      "p/bin/run.ts",
      "p/README.md",
      "loose/src/a.ts",
    );

    // Act
    const sizes = folderSizesOf(paths, [pkg("p")]);

    // Assert
    expect(sizes).toStrictEqual([
      { folder: "p/src", entries: 3, limit: 12 },
      { folder: "p/src/inner", entries: 2, limit: 12 },
      { folder: "p/tests", entries: 1, limit: 12 },
    ]);
  });

  it("is judged by the limit of the deepest package holding it", () => {
    // Arrange
    const paths = pathsOf("p/src/a.ts", "p/inner/src/b.ts");

    // Act
    const sizes = folderSizesOf(paths, [pkg("p", 20), pkg("p/inner", 5)]);

    // Assert
    expect(sizes).toStrictEqual([
      { folder: "p/inner/src", entries: 1, limit: 5 },
      { folder: "p/src", entries: 1, limit: 20 },
    ]);
  });
});
