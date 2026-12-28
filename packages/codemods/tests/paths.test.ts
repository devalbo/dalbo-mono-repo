import { describe, expect, it } from "vitest";
import { workingFolderOf } from "#src/paths.ts";

/** The command's paths (src/paths.ts): read from the folder pnpm was run from. */

describe("the folder a command's paths start from", () => {
  it.each([
    ["where pnpm was run", { INIT_CWD: "/repo" }, "/repo"],
    ["the current folder, run without pnpm", {}, "/here"],
    ["the current folder, where pnpm's is empty", { INIT_CWD: "" }, "/here"],
  ])("is %s", (_what, environment, folder) => {
    // Act, Assert
    expect(workingFolderOf(environment, "/here")).toBe(folder);
  });
});
