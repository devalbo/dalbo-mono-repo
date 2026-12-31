import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { fileTextSchema } from "dalbo-facts";
import { findRoot, repoOf } from "#src/commands/repoRoot.ts";
import { fakeContext, path, workspaceFiles } from "#tests/helpers/fakeContext.ts";

describe("findRoot", () => {
  it("walks up to the folder holding pnpm-workspace.yaml", async () => {
    // Arrange
    const { ctx } = fakeContext({ files: workspaceFiles("dalbo-mono-repo") });

    // Act, Assert
    await expect(findRoot(ctx, path("/repo/packages/p/src"))).resolves.toBe("/repo");
    await expect(findRoot(ctx, path("/repo"))).resolves.toBe("/repo");
  });

  it("finds nothing outside a workspace", async () => {
    // Act, Assert
    await expect(findRoot(fakeContext({}).ctx, path("/elsewhere/deep"))).resolves.toBeNull();
  });
});

const withRoot = (manifest: z.input<typeof fileTextSchema>) =>
  fakeContext({ files: { ...workspaceFiles(null), "/repo/package.json": manifest } }).ctx;

describe("repoOf", () => {
  it("names the repo by its root package.json's name", async () => {
    // Act, Assert
    await expect(
      repoOf(fakeContext({ files: workspaceFiles("dalbo-mono-repo") }).ctx, path("/repo")),
    ).resolves.toBe("dalbo-mono-repo");
  });

  it("falls back to the start of its first commit: no manifest, no name, not a moniker, not JSON", async () => {
    // Arrange
    const commit = "0123456789ab";

    // Act, Assert
    await expect(
      repoOf(fakeContext({ files: workspaceFiles(null) }).ctx, path("/repo")),
    ).resolves.toBe(commit);
    for (const manifest of ["{}", "[]", JSON.stringify({ name: "Not A Name" }), "{ not json"]) {
      await expect(repoOf(withRoot(manifest), path("/repo"))).resolves.toBe(commit);
    }
  });
});
