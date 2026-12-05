import { describe, expect, it } from "vitest";
import { findRoot, listProjects, readManifest } from "../../../src/commands/workspace.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { moonProjects, moonQueryFails } from "../../helpers/moon.ts";

describe("findRoot", () => {
  it("walks up to the folder holding pnpm-workspace.yaml", async () => {
    const { ctx } = fakeContext({ files: workspaceFiles() });
    expect(await findRoot(ctx, "/repo/packages/p/src")).toBe("/repo");
    expect(await findRoot(ctx, "/repo")).toBe("/repo");
  });

  it("finds nothing outside a workspace", async () => {
    expect(await findRoot(fakeContext().ctx, "/elsewhere/deep")).toBeUndefined();
  });
});

describe("readManifest", () => {
  it("parses a package's manifest with its policy defaults", async () => {
    const result = await readManifest(
      fakeContext({ files: workspaceFiles() }).ctx,
      "/repo/packages/p",
    );
    expect(result).toEqual({
      success: true,
      data: { name: "@x/p", check: { except: [], coverageMinimum: 100 } },
    });
  });

  it("reports a manifest that isn't JSON, or a policy without a why, by path", async () => {
    const broken = fakeContext({ files: { "/p/package.json": "{nope" } });
    expect(await readManifest(broken.ctx, "/p")).toMatchObject({
      success: false,
      error: { code: "MANIFEST_INVALID" },
    });
    const unexplained = fakeContext({
      files: {
        "/p/package.json": JSON.stringify({ name: "x", check: { except: [{ check: "lint" }] } }),
      },
    });
    const result = await readManifest(unexplained.ctx, "/p");
    expect(result).toMatchObject({ success: false, error: { code: "MANIFEST_INVALID" } });
    expect(result.success ? "" : result.error.message).toContain("/p/package.json");
  });
});

describe("listProjects", () => {
  it("lists moon's projects from the root's moon", async () => {
    const fake = fakeContext({ script: moonProjects({ dalbo: "/repo/packages/dalbo" }) });
    expect(await listProjects(fake.ctx, "/repo")).toEqual([
      { id: "dalbo", root: "/repo/packages/dalbo" },
    ]);
    expect(fake.calls[0]).toEqual({ tool: "moon", args: ["query", "projects"], cwd: "/repo" });
  });

  it("throws when moon can't list them", async () => {
    await expect(
      listProjects(fakeContext({ script: moonQueryFails }).ctx, "/repo"),
    ).rejects.toThrow("moon query projects failed: moon exploded");
  });
});
