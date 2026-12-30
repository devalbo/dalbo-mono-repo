import { describe, expect, it } from "vitest";
import { foundIn, SRC } from "./asked.ts";

/**
 * Forms each tool was tried on as the check was built (slice-040, Design 9): oxlint 1.98.0, oxfmt 0.83.0 and TypeScript
 * 7.1.2, 2026-12-24. The first are obeyed, and found; the others aren't obeyed, and hide nothing.
 */

describe("a comment its tool obeys", () => {
  it.each([
    ["rules by spaces", "// oxlint-disable-next-line no-eval no-alert", 2],
    ["a why with no space before it", "// oxlint-disable-next-line no-eval--why", 1],
    ["the lint's, over lines", "/*\n oxlint-disable-next-line no-eval */", 1],
    ["no space after the slashes", "//oxfmt-ignore", 1],
    ["the formatter's, over lines", "/*\n oxfmt-ignore\n*/", 1],
    ["TypeScript's, on a block's last line", "/**\n * @ts-ignore */", 1],
    ["TypeScript's, after four slashes", "//// @ts-ignore", 1],
    ["TypeScript's, in a longer word", "// @ts-expect-errors", 1],
    ["a whole file's, in capitals", "// @TS-NOCHECK", 1],
    ["a whole file's, after three slashes, with why", "/// @ts-nocheck: why", 1],
  ])("is found: %s", (_name, comment, many) => {
    // Act, Assert
    expect(foundIn(`${comment}\nexport const a = 1;\n`, SRC)).toHaveLength(many);
  });
});

describe("a comment its tool takes no notice of", () => {
  it.each([
    ["the lint's, after three slashes", "/// oxlint-disable-next-line no-eval"],
    ["the lint's, with a colon", "// oxlint-disable-next-line: no-eval"],
    ["the formatter's, with a why", "// oxfmt-ignore -- why"],
    ["the formatter's, after three slashes", "/// oxfmt-ignore"],
    ["TypeScript's, on a block's first line of two", "/* @ts-ignore\n why */"],
    ["TypeScript's, above a block's end", "/**\n * @ts-ignore\n */"],
    ["TypeScript's, in capitals", "// @TS-IGNORE"],
    ["a whole file's, in a block", "/* @ts-nocheck */"],
    ["a whole file's, in a longer word", "// @ts-nochecked"],
  ])("isn't found: %s", (_name, comment) => {
    // Act, Assert
    expect(foundIn(`${comment}\nexport const a = 1;\n`, SRC)).toStrictEqual([]);
  });
});
