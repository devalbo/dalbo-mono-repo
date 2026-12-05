import { describe, expect, it } from "vitest";
import { exceptions } from "../../../src/commands/exceptions.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { moonProjects } from "../../helpers/moon.ts";

describe("exceptions", () => {
  it("rolls every package's exceptions into one list", async () => {
    const exception = { check: "coverage", files: ["src/w.ts"], why: "static list" };
    const fake = fakeContext({
      files: {
        ...workspaceFiles({ name: "@x/p", check: { except: [exception] } }),
        "/repo/packages/q/package.json": JSON.stringify({ name: "@x/q" }),
      },
      script: moonProjects({ p: "/repo/packages/p", q: "/repo/packages/q" }),
    });
    expect(await exceptions(fake.ctx, "/repo")).toEqual({
      success: true,
      data: [{ package: "@x/p", exception }],
    });
  });

  it("stops at a package whose policy is invalid", async () => {
    const fake = fakeContext({
      files: workspaceFiles({ name: "@x/p", check: { except: [{ check: "lint" }] } }),
      script: moonProjects({ p: "/repo/packages/p" }),
    });
    expect(await exceptions(fake.ctx, "/repo")).toMatchObject({
      success: false,
      error: { code: "MANIFEST_INVALID" },
    });
  });

  it("reports a missing workspace", async () => {
    expect(await exceptions(fakeContext().ctx, "/nowhere")).toMatchObject({
      success: false,
      error: { code: "ROOT_NOT_FOUND" },
    });
  });
});
