import { describe, expect, it } from "vitest";
import { movedWith, packageIs } from "#tests/helpers/onPackages.ts";

/** Entries whose files move, one to where another's was (slice-064b, Design 5; cl-vk7/1027): each is followed by where it was, once. */

const PACKAGE = "packages/c/package.json";
const ONE = "packages/c/src/one.ts";
const TWO = "packages/c/src/two.ts";
const THREE = "packages/c/src/three.ts";
const FILES = {
  [ONE]: "export const one = 1;\n",
  [TWO]: "export const two = 2;\n",
  [PACKAGE]: packageIs("c", { exports: { "./one": "./src/one.ts", "./two": "./src/two.ts" } }),
};

describe("two entries of a package", () => {
  it.each([
    {
      title: "one goes where the other was, and that one on",
      moves: [
        { from: ONE, to: TWO },
        { from: TWO, to: THREE },
      ],
      exports: { "./one": "./src/two.ts", "./two": "./src/three.ts" },
    },
    {
      title: "they change places",
      moves: [
        { from: ONE, to: TWO },
        { from: TWO, to: ONE },
      ],
      exports: { "./one": "./src/two.ts", "./two": "./src/one.ts" },
    },
    {
      title: "one moves, and the other stays",
      moves: [{ from: TWO, to: THREE }],
      exports: { "./one": "./src/one.ts", "./two": "./src/three.ts" },
    },
  ])("each name their own file still, where $title", async ({ moves, exports }) => {
    // Act
    const { left } = await movedWith(FILES, moves, PACKAGE);

    // Assert
    expect(left).toHaveProperty("exports", exports);
  });
});
