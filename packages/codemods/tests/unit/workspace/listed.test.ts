import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Text } from "#src/sweeps/code.ts";
import { codemodsFileAt } from "#src/workspace/codemodsFile.ts";
import { packageFolders } from "#src/workspace/packageFolders.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";

/** What's read from the root before a run, where a fault was caught by no test (slice-064a, Design 2). */

const packagesBy = (workspace: Text) => {
  const { root } = madeRepo([["site/package.json", "{}"]], []);
  writeFileSync(join(root, "pnpm-workspace.yaml"), workspace);
  return packageFolders(root);
};

describe("the workspace's packages", () => {
  it.each([
    ["one listed under another setting", "packages:\n  - packages/*\nother:\n  - site\n"],
    ["one that's commented out", "packages:\n  - packages/*\n  # - site\n"],
  ])("leave out %s", (_what, workspace) => {
    // Act
    const folders = packagesBy(workspace);

    // Assert
    expect(folders).toStrictEqual(["packages/one"]);
  });

  it.each([
    ["one that's written with more spaces", "packages:\n  -   site\n"],
    ["the last, in a file with no line end after it", "packages:\n  - site"],
  ])("have %s", (_what, workspace) => {
    // Act
    const folders = packagesBy(workspace);

    // Assert
    expect(folders).toStrictEqual(["site"]);
  });
});

describe("codemods.json", () => {
  it("is as an empty one, where there's none", () => {
    // Arrange
    const { root } = madeRepo([], []);

    // Act
    const file = codemodsFileAt(root);

    // Assert
    expect(file).toStrictEqual({ kind: "read", value: { names: [], pure: [] } });
  });
});
