/** From bfg-mono-repo's tooling/scripts/tests/lint/entryPaths.test.ts at 7ce6e0de0. */
import { describe, expect, it } from "vitest";
import { isPackageTestFile, resolvedSrcImport } from "#src/plugins/entries/entryExports.ts";
import { moduleFileBeside } from "#src/plugins/entries/sourceFiles.ts";
import { AT, filesIn } from "#tests/helpers/sourceFiles.ts";

/** Path helpers of the entries' walk (moduleFileBeside, isPackageTestFile, resolvedSrcImport). */

const FILES = filesIn(AT, {
  "src/a.ts": "export const a = 1;\n",
  "tests/helper.ts": "export const h = 1;\n",
});
const TEST = `${AT}/tests/a.test.ts`;

describe("path helpers", () => {
  it("finds a module beside a file", () => {
    // Act, Assert
    expect(moduleFileBeside(FILES, TEST, "../src/a.ts")).toBe(`${AT}/src/a.ts`);
    expect(moduleFileBeside(FILES, TEST, "../src/missing.ts")).toBeUndefined();
    expect(moduleFileBeside(FILES, TEST, "#src/a.ts")).toBe(`${AT}/src/a.ts`);
    expect(moduleFileBeside(FILES, TEST, "vitest")).toBeUndefined();
  });

  it("knows a package's test file", () => {
    // Act, Assert
    expect(isPackageTestFile(TEST, AT)).toBe(true);
    expect(isPackageTestFile(`${AT}/src/a.ts`, AT)).toBe(false);
  });

  it("knows an import under src, by a dot and by name", () => {
    // Act, Assert
    expect(resolvedSrcImport({ files: FILES, home: AT }, TEST, "../src/a.ts")).toBe(
      `${AT}/src/a.ts`,
    );
    expect(resolvedSrcImport({ files: FILES, home: AT }, TEST, "#src/a.ts")).toBe(`${AT}/src/a.ts`);
    expect(resolvedSrcImport({ files: FILES, home: AT }, TEST, "#tests/helper.ts")).toBeUndefined();
    expect(resolvedSrcImport({ files: FILES, home: AT }, TEST, "./helper.ts")).toBeUndefined();
    expect(resolvedSrcImport({ files: FILES, home: AT }, TEST, "vitest")).toBeUndefined();
  });
});
