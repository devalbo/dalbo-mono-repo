import { describe, expect, it } from "vitest";
import { installHooks } from "../../../src/commands/hooks.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";

describe("installHooks", () => {
  it("points git at the tracked .githooks folder", async () => {
    const fake = fakeContext({ files: workspaceFiles() });
    expect(await installHooks(fake.ctx, "/repo/packages/p")).toEqual({
      success: true,
      data: { path: ".githooks", changed: true },
    });
    expect(fake.hooksPaths).toEqual([".githooks"]);
  });

  it("writes nothing when git already points there", async () => {
    const fake = fakeContext({ files: workspaceFiles(), git: { hooksPath: ".githooks" } });
    expect(await installHooks(fake.ctx, "/repo")).toEqual({
      success: true,
      data: { path: ".githooks", changed: false },
    });
    expect(fake.hooksPaths).toEqual([]);
  });

  it("reports a missing workspace", async () => {
    expect(await installHooks(fakeContext().ctx, "/nowhere")).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
  });
});
