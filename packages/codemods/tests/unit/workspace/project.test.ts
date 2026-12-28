import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { repoPathSchema } from "dalbo-limits";
import { describe, expect, it } from "vitest";
import { packageFolders } from "#src/workspace/packageFolders.ts";
import { pathOf, projectAt } from "#src/workspace/project.ts";
import { madeRepo } from "#tests/unit/helpers/repo.ts";
import type { Text } from "#src/sweeps/code.ts";

/** Which files a run reads (slice-064a, Design 2). */

const packagesBy = (workspace: Text) => {
  const { root } = madeRepo(
    [
      ["packages/two/package.json", "{}"],
      ["packages/none/a.ts", ""],
      ["site/package.json", "{}"],
      ["archive/old/package.json", "{}"],
    ],
    [],
  );
  writeFileSync(join(root, "pnpm-workspace.yaml"), workspace);
  return packageFolders(root);
};

describe("the workspace's packages", () => {
  it.each([
    ["its list is all there is", "packages:\n  - packages/*\n  - site\n"],
    [
      "more settings are around it",
      "x: 1\npackages:\n  - 'packages/*' # all\n  - \"site\"\ny:\n  - other\n",
    ],
    [
      "it names the archive, which isn't changed",
      "packages:\n  - packages/*\n  - site\n  - archive/old\n",
    ],
  ])("are each folder with a package.json, where %s", (_what, workspace) => {
    // Arrange, Act, Assert
    expect(packagesBy(workspace)).toStrictEqual(["packages/one", "packages/two", "site"]);
  });
});

describe("the project", () => {
  it("has the packages' source by the repo's own options, and nothing built, installed or wrong on purpose", () => {
    // Arrange
    const { root } = madeRepo(
      [
        ["tsconfig.base.json", '{ "compilerOptions": { "strict": true, "lib": ["esnext"] } }'],
        ["packages/one/src/a.ts", "export const a = 1;\n"],
        ["packages/one/src/b.tsx", "export const b = 1;\n"],
        ["packages/one/dist/a.ts", ""],
        ["packages/one/node_modules/x/a.ts", ""],
        ["packages/one/tests/fixtures/a.ts", ""],
        ["elsewhere/a.ts", ""],
      ],
      [],
    );

    // Act
    const project = projectAt(root);

    // Assert
    expect(project.getCompilerOptions()).toMatchObject({ strict: true });
    expect(project.getSourceFiles().map((file) => pathOf(root, file))).toStrictEqual(
      ["packages/one/src/a.ts", "packages/one/src/b.tsx"].map((path) => repoPathSchema.parse(path)),
    );
  });
});
