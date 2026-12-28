import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { tsconfigsUnder, workspaceProject } from "#src/workspace.ts";

/** The workspace as one project (src/workspace.ts): every package's sources, by its tsconfig. */

const TSCONFIG = JSON.stringify({
  compilerOptions: { allowImportingTsExtensions: true, moduleResolution: "bundler", noEmit: true },
  include: ["src"],
});

const made: string[] = [];

/** A workspace on disk: each of `packages` with a tsconfig.json and one source file. */
const workspaceOf = (packages: readonly string[]): string => {
  const root = mkdtempSync(join(tmpdir(), "codemods-"));
  made.push(root);
  for (const folder of packages) {
    mkdirSync(join(root, folder, "src"), { recursive: true });
    writeFileSync(join(root, folder, "tsconfig.json"), TSCONFIG);
    writeFileSync(join(root, folder, "src", "index.ts"), "export const one = 1;\n");
  }
  return root;
};

describe("the workspace", () => {
  afterEach(() => {
    for (const root of made.splice(0)) {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("is every package's tsconfig.json, skipping installs, builds and fixtures", () => {
    // Arrange
    const root = workspaceOf(["packages/a", "tooling/b", "node_modules/c", "tooling/b/fixtures/d"]);

    // Act
    const found = tsconfigsUnder(root).map((path) => path.slice(root.length + 1));

    // Assert
    expect(found.toSorted()).toStrictEqual(["packages/a/tsconfig.json", "tooling/b/tsconfig.json"]);
  });

  it("is one project of every package's sources", () => {
    // Arrange
    const root = workspaceOf(["packages/a", "tooling/b"]);

    // Act
    const files = workspaceProject(root).getSourceFiles();

    // Assert
    expect(files.map((file) => file.getFilePath().slice(root.length + 1)).toSorted()).toStrictEqual(
      ["packages/a/src/index.ts", "tooling/b/src/index.ts"],
    );
  });

  it("is refused where there's no package at all", () => {
    // Arrange
    const root = workspaceOf([]);

    // Act, Assert
    expect(() => workspaceProject(root)).toThrow("no tsconfig.json under");
  });
});
