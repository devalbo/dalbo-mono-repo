/** From bfg-mono-repo's tooling/scripts/tests/lint/entryPaths.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { parseSync } from "oxc-parser";
import type { Node } from "oxc-parser";
import { describe, expect, it } from "vitest";
import {
  isPackageTestFile,
  moduleFileBeside,
  resolvedSrcImport,
  starTargetBeside,
} from "#src/lint/entries/entryExports.ts";
import { folderWith } from "#tests/folderWith.ts";

/**
 * Path helpers beside entryExports (moduleFileBeside, starTargetBeside, isPackageTestFile,
 * resolvedSrcImport).
 */

/** The `from` of the first `export * from` in `program`. */
const exportAllSource = (program: ReturnType<typeof parseSync>["program"]): Node => {
  for (const statement of program.body) {
    if (statement.type === "ExportAllDeclaration") {
      return statement.source;
    }
  }
  throw new Error("expected export * from");
};

describe("starTargetBeside", () => {
  it("resolves an export-all source beside the file, and none for a non-literal", () => {
    // Arrange
    const root = folderWith({
      "index.ts": 'export * from "./a.ts";\n',
      "a.ts": "export const a = 1;\n",
    });
    const file = join(root, "index.ts");
    const { program } = parseSync(file, readFileSync(file, "utf8"), { lang: "ts" });
    const plain = folderWith({ "index.ts": "export const x = 1;\n" });
    const plainFile = join(plain, "index.ts");
    const plainProgram = parseSync(plainFile, readFileSync(plainFile, "utf8"), {
      lang: "ts",
    }).program;

    // Act / Assert
    expect(starTargetBeside(file, exportAllSource(program))).toBe(join(root, "a.ts"));
    expect(starTargetBeside(plainFile, plainProgram)).toBeUndefined();
  });
});

describe("path helpers", () => {
  it("finds a module beside a file", () => {
    // Arrange
    const root = folderWith({ "src/a.ts": "export const a = 1;\n" });

    // Act / Assert
    expect(moduleFileBeside(join(root, "tests/x.ts"), "../src/a.ts")).toBe(join(root, "src/a.ts"));
    expect(moduleFileBeside(join(root, "tests/x.ts"), "../src/missing.ts")).toBeUndefined();
  });

  it("knows a package test file and a relative import under src", () => {
    // Arrange
    const root = folderWith({ "src/a.ts": "export const a = 1;\n" });
    const testFile = join(root, "tests/a.test.ts");

    // Act / Assert
    expect(isPackageTestFile(testFile, root)).toBe(true);
    expect(isPackageTestFile(join(root, "src/a.ts"), root)).toBe(false);
    expect(resolvedSrcImport(testFile, undefined, root)).toBeUndefined();
    expect(resolvedSrcImport(testFile, "../src/a.ts", root)).toBe(join(root, "src/a.ts"));
  });
});
