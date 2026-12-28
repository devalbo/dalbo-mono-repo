import { describe, expect, it } from "vitest";
import type { z } from "zod";
import type { fileTextSchema } from "dalbo-facts";
import { findRoot, repoOf } from "../../../src/commands/repoRoot.ts";
import { fakeContext, path, workspaceFiles } from "../../helpers/fakeContext.ts";

describe("findRoot", () => {
  it("walks up to the folder holding pnpm-workspace.yaml", async () => {
    // Arrange
    const { ctx } = fakeContext({ files: workspaceFiles() });

    // Act, Assert
    expect(await findRoot(ctx, path("/repo/packages/p/src"))).toBe("/repo");
    expect(await findRoot(ctx, path("/repo"))).toBe("/repo");
  });

  it("finds nothing outside a workspace", async () => {
    // Act, Assert
    expect(await findRoot(fakeContext().ctx, path("/elsewhere/deep"))).toBeNull();
  });
});

const withRoot = (manifest: z.input<typeof fileTextSchema>) =>
  fakeContext({ files: { ...workspaceFiles(null), "/repo/package.json": manifest } }).ctx;

describe("repoOf", () => {
  it("names the repo by its root package.json's name", async () => {
    // Act, Assert
    expect(await repoOf(fakeContext({ files: workspaceFiles() }).ctx, path("/repo"))).toBe(
      "dalbo-mono-repo",
    );
  });

  it("falls back to the start of its first commit: no manifest, no name, not a moniker, not JSON", async () => {
    // Arrange
    const commit = "0123456789ab";

    // Act, Assert
    expect(await repoOf(fakeContext({ files: workspaceFiles(null) }).ctx, path("/repo"))).toBe(
      commit,
    );
    for (const manifest of ["{}", "[]", JSON.stringify({ name: "Not A Name" }), "{ not json"]) {
      expect(await repoOf(withRoot(manifest), path("/repo"))).toBe(commit);
    }
  });
});
