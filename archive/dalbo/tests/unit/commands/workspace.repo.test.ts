import { describe, expect, it } from "vitest";
import { ofRepo } from "../../../src/commands/coord.ts";
import { repoOf } from "../../../src/commands/workspace.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";

const withRoot = (manifest: string) =>
  fakeContext({ files: { ...workspaceFiles(), "/repo/package.json": manifest } }).ctx;

describe("repoOf", () => {
  it("names the repo by its root package.json's name", async () => {
    expect(await repoOf(withRoot(JSON.stringify({ name: "devalbo-com" })), "/repo")).toBe(
      "devalbo-com",
    );
  });

  it("falls back to the start of its first commit: no manifest, no name, or not a moniker", async () => {
    const commit = "0123456789ab";
    expect(await repoOf(fakeContext({ files: workspaceFiles() }).ctx, "/repo")).toBe(commit);
    expect(await repoOf(withRoot("{}"), "/repo")).toBe(commit);
    expect(await repoOf(withRoot("[]"), "/repo")).toBe(commit);
    expect(await repoOf(withRoot(JSON.stringify({ name: "Not A Name" })), "/repo")).toBe(commit);
  });
});

describe("ofRepo", () => {
  it("keeps one repo's facts, or all of them for null", () => {
    const rows = [{ repo: "a" }, { repo: "b" }];
    expect(ofRepo(rows, "a")).toEqual([{ repo: "a" }]);
    expect(ofRepo(rows, null)).toEqual(rows);
  });
});
