import { describe, expect, it } from "vitest";
import { nodeFits } from "../../../src/commands/nodeVersion.ts";
import { fakeContext, workspaceFiles } from "../../helpers/fakeContext.ts";
import { cli } from "../../helpers/cli.ts";
import { IN_REPO } from "../../helpers/sliceCommands.ts";
import { plainResult } from "../../helpers/plainError.ts";

/** dalbo on a Node older than the repo's `.nvmrc` asks for (slice-002a1's plan, Design 6). */

/** The fake workspace, on `node`, its `.nvmrc` saying `nvmrc` (none when null). */
const on = (node: string, nvmrc: string | null) =>
  fakeContext({
    node,
    files: { ...workspaceFiles(), ...(nvmrc === null ? {} : { "/repo/.nvmrc": nvmrc }) },
  });

const fits = async (node: string, nvmrc: string | null) =>
  (await nodeFits(on(node, nvmrc).ctx, IN_REPO)).success;

describe("node version", () => {
  it("lets a Node as new as .nvmrc asks run, or newer, in each way .nvmrc writes it", async () => {
    expect(await fits("26.14.0", "26\n")).toBe(true);
    expect(await fits("27.0.0", "v26")).toBe(true);
    expect(await fits("26.14.0", "26.1.0")).toBe(true);
  });

  it("lets anything run outside a repo, without .nvmrc, or with one that isn't a number", async () => {
    expect((await nodeFits(fakeContext({ node: "20.0.0" }).ctx, IN_REPO)).success).toBe(true);
    expect(await fits("20.0.0", null)).toBe(true);
    expect(await fits("20.0.0", "lts/*")).toBe(true);
  });

  it("refuses an older Node, naming both, and saying nvm use", async () => {
    expect(plainResult(await nodeFits(on("24.12.0", "26\n").ctx, IN_REPO))).toEqual({
      success: false,
      error: {
        code: "NODE_TOO_OLD",
        message:
          "this is Node 24.12.0, and the repo's .nvmrc asks for 26\nrun nvm use, then dalbo again",
      },
    });
  });

  it("is checked before a command runs, so nothing is opened; help still prints", async () => {
    const old = on("24.12.0", "26\n");
    expect(await cli(old, "slices")).toEqual({
      code: 2,
      printed: [
        "dalbo: NODE_TOO_OLD: this is Node 24.12.0, and the repo's .nvmrc asks for 26\n  run nvm use, then dalbo again",
      ],
    });
    expect(old.opened).toEqual([]);
    expect((await cli(old, "help")).code).toBe(0);
  });
});

describe('node version, compared whole (slice-029, Design 4; devalbo: "compare whole")', () => {
  it("compares the whole version .nvmrc pins, a part at a time (slice-029, Design 4)", async () => {
    expect(await fits("26.14.0", "26.15.1\n")).toBe(false);
    expect(await fits("26.15.0", "v26.15.1")).toBe(false);
    expect(await fits("26.15.1", "26.15.1")).toBe(true);
    expect(await fits("26.15.2", "26.15.1")).toBe(true);
    expect(await fits("26.16.0", "26.15.1")).toBe(true);
    expect(await fits("27.0.0", "26.15.1")).toBe(true);
    expect(await fits("26.14.9", "26.15")).toBe(false);
    expect(await fits("26.15.0", "26.15")).toBe(true);
    expect(await fits("26.15.1-nightly20261220", "26.15.1")).toBe(true);
  });

  it("refuses a Node below the pinned release, naming both, and saying nvm use", async () => {
    expect(plainResult(await nodeFits(on("26.14.0", "v26.15.1\n").ctx, IN_REPO))).toEqual({
      success: false,
      error: {
        code: "NODE_TOO_OLD",
        message:
          "this is Node 26.14.0, and the repo's .nvmrc asks for 26.15.1\nrun nvm use, then dalbo again",
      },
    });
  });
});
