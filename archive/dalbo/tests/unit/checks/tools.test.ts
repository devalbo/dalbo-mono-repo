import { describe, expect, it } from "vitest";
import { countMatches, runTool, toolPath } from "../../../src/checks/tools.ts";
import { exitWith, fakeContext } from "../../helpers/fakeContext.ts";
import { pkgUnderCheck } from "./pkg.ts";

describe("toolPath", () => {
  it("prefers the package's own install, then the root's", async () => {
    const local = fakeContext({ files: { "/repo/packages/p/node_modules/.bin/astro": "" } });
    expect(await toolPath(local.ctx, pkgUnderCheck(), "astro")).toBe(
      "/repo/packages/p/node_modules/.bin/astro",
    );
    expect(await toolPath(fakeContext().ctx, pkgUnderCheck(), "tsc")).toBe(
      "/repo/node_modules/.bin/tsc",
    );
  });
});

describe("runTool", () => {
  it("shows what the tool printed, trimmed, and prints nothing for silence", async () => {
    const loud = fakeContext({ script: () => exitWith(1, "out\n", "err\n") });
    await runTool(loud.ctx, pkgUnderCheck(), "tsc", ["-p", "."]);
    expect(loud.printed).toEqual(["out\nerr"]);
    expect(loud.calls).toEqual([{ tool: "tsc", args: ["-p", "."], cwd: "/repo/packages/p" }]);

    const quiet = fakeContext();
    await runTool(quiet.ctx, pkgUnderCheck(), "tsc", []);
    expect(quiet.printed).toEqual([]);
  });
});

describe("countMatches", () => {
  it("counts every match", () => {
    expect(countMatches("error TS1 error TS22", /error TS\d+/gu)).toBe(2);
    expect(countMatches("", /x/gu)).toBe(0);
  });
});
