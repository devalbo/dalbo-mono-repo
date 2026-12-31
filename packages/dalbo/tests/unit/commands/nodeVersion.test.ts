import { describe, expect, it } from "vitest";
import type { z } from "zod";
import { nodeFits, type nodeVersionSchema } from "#src/commands/nodeVersion.ts";
import type { fileTextSchema } from "dalbo-facts";
import { fakeContext, workspaceFiles } from "#tests/helpers/fakeContext.ts";
import { cli } from "#tests/helpers/cli.ts";
import { IN_REPO } from "#tests/helpers/sliceCommands.ts";
import { plainResult } from "#tests/helpers/plainError.ts";

/** dalbo on a Node older than the repo's `.nvmrc` asks for (slice-002a1's plan, Design 6). */

type Node = z.input<typeof nodeVersionSchema>;
type Nvmrc = z.input<typeof fileTextSchema> | null;

/** The fake workspace, on `node`, its `.nvmrc` saying `nvmrc` (none when null). */
const on = (node: Node, nvmrc: Nvmrc) =>
  fakeContext({
    node,
    files: {
      ...workspaceFiles("dalbo-mono-repo"),
      ...(nvmrc === null ? {} : { "/repo/.nvmrc": nvmrc }),
    },
  });

const fits = async (node: Node, nvmrc: Nvmrc) => {
  const found = await nodeFits(on(node, nvmrc).ctx, IN_REPO);
  return found.success;
};

/** A Node, and the `.nvmrc` it's held to. */
type Pair = readonly [Node, Nvmrc];
const TOO_OLD: readonly Pair[] = [
  ["26.14.0", "26.15.1\n"],
  ["26.15.0", "v26.15.1"],
  ["26.14.9", "26.15"],
];
const NEW_ENOUGH: readonly Pair[] = [
  ["26.15.1", "26.15.1"],
  ["26.15.2", "26.15.1"],
  ["26.16.0", "26.15.1"],
  ["27.0.0", "26.15.1"],
  ["26.15.0", "26.15"],
  ["26.15.1-nightly20261220", "26.15.1"],
];

describe("node version", () => {
  it("lets a Node as new as .nvmrc asks run, or newer, in each way .nvmrc writes it", async () => {
    // Act, Assert
    await expect(fits("26.14.0", "26\n")).resolves.toBe(true);
    await expect(fits("27.0.0", "v26")).resolves.toBe(true);
    await expect(fits("26.14.0", "26.1.0")).resolves.toBe(true);
  });

  it("lets anything run outside a repo, without .nvmrc, or with one that isn't a number", async () => {
    // Act, Assert
    const outside = await nodeFits(fakeContext({ node: "20.0.0" }).ctx, IN_REPO);
    expect(outside.success).toBe(true);
    await expect(fits("20.0.0", null)).resolves.toBe(true);
    await expect(fits("20.0.0", "lts/*")).resolves.toBe(true);
  });
});

describe("node version, an older one", () => {
  it("refuses an older Node, naming both, and saying nvm use", async () => {
    // Act, Assert
    const refused = await nodeFits(on("24.12.0", "26\n").ctx, IN_REPO);
    expect(plainResult(refused)).toStrictEqual({
      success: false,
      error: {
        code: "NODE_TOO_OLD",
        message:
          "this is Node 24.12.0, and the repo's .nvmrc asks for 26\nrun nvm use, then dalbo again",
      },
    });
  });

  it("is checked before a command runs, so nothing is opened; help still prints", async () => {
    // Arrange
    const old = on("24.12.0", "26\n");

    // Act, Assert
    await expect(cli(old, "slices")).resolves.toStrictEqual({
      code: 2,
      printed: [
        "dalbo: NODE_TOO_OLD: this is Node 24.12.0, and the repo's .nvmrc asks for 26\n  run nvm use, then dalbo again",
      ],
    });
    expect(old.opened).toStrictEqual([]);
    const told = await cli(old, "help");
    expect(told.code).toBe(0);
  });
});

describe('node version, compared whole (slice-029, Design 4; devalbo: "compare whole")', () => {
  it("compares the whole version .nvmrc pins, a part at a time (slice-029, Design 4)", async () => {
    // Arrange
    const pairs = [...TOO_OLD, ...NEW_ENOUGH];

    // Act
    const fit = await Promise.all(pairs.map(([node, nvmrc]) => fits(node, nvmrc)));

    // Assert
    expect(pairs.filter((_pair, at) => fit[at] === true)).toStrictEqual(NEW_ENOUGH);
  });

  it("refuses a Node below the pinned release, naming both, and saying nvm use", async () => {
    // Act, Assert
    const refused = await nodeFits(on("26.14.0", "v26.15.1\n").ctx, IN_REPO);
    expect(plainResult(refused)).toStrictEqual({
      success: false,
      error: {
        code: "NODE_TOO_OLD",
        message:
          "this is Node 26.14.0, and the repo's .nvmrc asks for 26.15.1\nrun nvm use, then dalbo again",
      },
    });
  });
});
