import { describe, expect, it } from "vitest";
import { folderSizesOf, packagesIn } from "#src/folderSizes/sizes.ts";
import { gitListSchema, pathsIn } from "#src/reading/gitList.ts";
import { LIMITS } from "#src/limitsApproved/limits.ts";
import type { Words } from "#tests/helpers/written.ts";

/** Git's list of files, split (slice-024, Design 10). */

const listOf = (...paths: readonly Words[]) =>
  gitListSchema.parse(paths.map((path) => `${path}\0`).join(""));

describe("pathsIn", () => {
  it("splits on NUL, each name as it is, outside ASCII or holding a newline, each once", () => {
    // Arrange
    const listed = listOf("p/src/a.ts", "p/src/café.ts", "p/src/a.ts", "two\nlines");

    // Act, Assert
    expect(pathsIn(listed)).toStrictEqual(["p/src/a.ts", "p/src/café.ts", "two\nlines"]);
  });

  it("gives none for an empty list", () => {
    // Act, Assert
    expect(pathsIn(listOf())).toStrictEqual([]);
  });

  it("so a folder's file with such a name is counted", () => {
    // Arrange
    const paths = pathsIn(listOf("p/package.json", "p/src/a.ts", "p/src/café.ts"));
    const packages = packagesIn(paths).map((folder) => ({ folder, limit: LIMITS.folderEntries }));

    // Act, Assert
    expect(folderSizesOf(paths, packages)).toStrictEqual([
      { folder: "p/src", entries: 2, limit: LIMITS.folderEntries },
    ]);
  });
});
