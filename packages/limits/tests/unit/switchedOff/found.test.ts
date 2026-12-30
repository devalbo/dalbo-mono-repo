import { describe, expect, it } from "vitest";
import type { Words } from "#tests/helpers/written.ts";
import { coverageComment } from "#tests/helpers/coverageComment.ts";
import { foundIn, SRC, TEST } from "./asked.ts";

/**
 * OFF-01 (slice-040): each comment that switches a check off is found, by its line, and what only looks like one isn't.
 * Each form here was tried on its own tool, 2026-12-23: oxlint 1.98.0, TypeScript 7, ast-v8-to-istanbul 1.0.8 and oxfmt
 * 0.83.0. They don't agree: one opened by two stars hides nothing from the lint or the formatter, and does from the
 * other two.
 */

const CODE = "export const a = 1;";

/** Each comment, on line 2, and what it's found to be. */
const FOUND = [
  ["// oxlint-disable-next-line no-eval", "lint-rule-hidden no-eval"],
  ["// eslint-disable-next-line no-eval", "lint-rule-hidden no-eval"],
  ["/* oxlint-disable-next-line no-eval */", "lint-rule-hidden no-eval"],
  ["/* oxlint-disable no-eval */", "lint-rule-hidden no-eval"],
  ["/* eslint-disable no-eval */", "lint-rule-hidden no-eval"],
  ["// oxlint-disable no-eval", "lint-rule-hidden no-eval"],
  ["export const b = 2; // oxlint-disable-line no-eval", "lint-rule-hidden no-eval"],
  ["export const b = 2; // eslint-disable-line no-eval", "lint-rule-hidden no-eval"],
  [
    "// oxlint-disable-next-line typescript/no-explicit-any",
    "lint-rule-hidden typescript/no-explicit-any",
  ],
  [
    "// oxlint-disable-next-line no-eval -- it's needed, no-alert isn't",
    "lint-rule-hidden no-eval",
  ],
  ["// oxlint-disable-next-line", "every-lint-rule"],
  ["// oxlint-disable-next-line -- it's needed", "every-lint-rule"],
  ["/* oxlint-disable */", "every-lint-rule"],
  ["/* eslint-disable */", "every-lint-rule"],
  ["// @ts-expect-error", "type-error-hidden @ts-expect-error"],
  ["// @ts-expect-error it isn't a brand", "type-error-hidden @ts-expect-error"],
  ["/* @ts-expect-error */", "type-error-hidden @ts-expect-error"],
  ["/** @ts-expect-error */", "type-error-hidden @ts-expect-error"],
  ["// @ts-ignore", "@ts-ignore"],
  ["// @ts-ignore: it's needed", "@ts-ignore"],
  ["/// @ts-ignore", "@ts-ignore"],
  ["/* @ts-ignore */", "@ts-ignore"],
  ["/** @ts-ignore */", "@ts-ignore"],
  // TypeScript reads no further than the word, so a longer one hides the error too.
  ["// @ts-ignored", "@ts-ignore"],
  ["/* v8 ignore next */", "coverage-hidden next"],
  ["/* v8 ignore next -- it's needed */", "coverage-hidden next"],
  ["/* v8 ignore next 3 */", "coverage-hidden next"],
  ["/** v8 ignore next */", "coverage-hidden next"],
  ["// v8 ignore next", "coverage-hidden next"],
  ["/* c8 ignore next */", "coverage-hidden next"],
  ["/* istanbul ignore if */", "coverage-hidden if"],
  ["/* istanbul ignore else */", "coverage-hidden else"],
  ["/* node:coverage ignore next */", "coverage-hidden next"],
  ["/* v8 ignore file */", "coverage-hidden file"],
  ["// oxfmt-ignore", "format-hidden oxfmt"],
  ["/* oxfmt-ignore */", "format-hidden oxfmt"],
  ["// prettier-ignore", "format-hidden prettier"],
];

describe("a comment that switches a check off", () => {
  it.each(FOUND)("is found by its line: %s", (comment, what) => {
    // Act, Assert
    expect(foundIn(`${CODE}\n${comment}\n${CODE}\n`, SRC)).toStrictEqual([`2 ${what}`]);
  });

  it("is found in a test as in `src/`", () => {
    // Arrange
    const text = FOUND.map(([comment]) => comment).join("\n");

    // Act, Assert
    expect(foundIn(text, TEST)).toStrictEqual(foundIn(text, SRC));
    expect(foundIn(text, TEST)).toHaveLength(FOUND.length);
  });

  it("is found at the top of a file, where the whole of it is left unchecked", () => {
    // Act, Assert
    expect(foundIn(`// @ts-nocheck\n${CODE}\n`, SRC)).toStrictEqual(["1 @ts-nocheck"]);
  });

  it("is two where it names two rules, the why no part of a name", () => {
    // Arrange
    const comment = "// oxlint-disable-next-line no-eval, typescript/no-explicit-any -- a, b";

    // Act, Assert
    expect(new Set(foundIn(`${comment}\n${CODE}\n`, SRC))).toStrictEqual(
      new Set<Words>([
        "1 lint-rule-hidden no-eval",
        "1 lint-rule-hidden typescript/no-explicit-any",
      ]),
    );
  });

  it("is each of several in one file, each at its own line", () => {
    // Arrange
    const text = `/* oxlint-disable no-eval */\n${CODE}\n// @ts-ignore\n${CODE}\n// oxfmt-ignore\n`;

    // Act, Assert
    expect(foundIn(text, SRC)).toStrictEqual([
      "1 lint-rule-hidden no-eval",
      "3 @ts-ignore",
      "5 format-hidden oxfmt",
    ]);
  });
});

describe("what switches nothing off", () => {
  it.each([
    ["in a string", 'export const s = "// oxlint-disable-next-line no-eval";'],
    ["in a string, for coverage", 'export const s = "/* v8 ignore next */";'],
    ["in a template", "export const s = `// @ts-ignore`;"],
    ["in a pattern", "export const s = /@ts-nocheck/u;"],
    ["spoken of in a comment, the lint's", "// see oxlint-disable-next-line no-eval"],
    ["spoken of in a comment, TypeScript's", "// each `@ts-expect-error` fails the typecheck"],
    ["spoken of in a comment, coverage's", "// a v8 ignore next is refused"],
    ["spoken of in a comment, the formatter's", "// see oxfmt-ignore"],
    ["opened by two stars, the lint's", "/** oxlint-disable no-eval */"],
    ["opened by two stars, the formatter's", "/** oxfmt-ignore */"],
    ["a comment that turns the lint on again", "/* oxlint-enable no-eval */"],
    ["a longer word, coverage's", "/* v8 ignore nextly */"],
    ["a longer word, the lint's", "/* oxlint-disabled no-eval */"],
    ["a longer word, the lint's other name", "// eslint-disabled"],
    ["a longer word, the lint's for a line", "// oxlint-disable-next-lines no-eval"],
    ["a longer word, the formatter's", "// oxfmt-ignored"],
    ["a longer word, the formatter's other name", "/* prettier-ignored */"],
  ])("isn't found: %s", (_name, text) => {
    // Act, Assert
    expect(foundIn(`${text}\n${CODE}\n`, SRC)).toStrictEqual([]);
  });
});

/** The tool that obeys these reads each line of the text, whatever it's in. */
describe("coverage's `start`", () => {
  const START = coverageComment("start");
  const STOP = coverageComment("stop");

  it.each([
    ["a comment", START],
    ["a comment opened by two stars", START.replace("/*", "/**")],
    ["a string", `export const s = "${START}";`],
    ["a template's second line", `export const s = \`\n${START}\`;`],
    ["prose in a comment", `// never write ${START} here`],
  ])("is found in %s", (_name, text) => {
    // Arrange
    const line = text.split("\n").length;

    // Act, Assert
    expect(foundIn(`${text}\n${CODE}\n`, SRC)).toStrictEqual([
      `${String(line)} coverage-hidden start`,
    ]);
  });

  it.each(["c8", "istanbul", "node:coverage"])("is found by %s's name too", (tool) => {
    // Assert
    expect(START).toContain("v8");

    // Act, Assert
    expect(foundIn(`${START.replace("v8", tool)}\n`, SRC)).toStrictEqual([
      "1 coverage-hidden start",
    ]);
  });

  it("is one with its `stop`, and a `stop` alone is none", () => {
    // Act, Assert
    expect(foundIn(`${START}\n${CODE}\n${STOP}\n`, SRC)).toStrictEqual(["1 coverage-hidden start"]);
    expect(foundIn(`${STOP}\n${CODE}\n`, SRC)).toStrictEqual([]);
  });
});

describe("a file that doesn't parse", () => {
  it.each([
    [
      "with a comment that switches the lint off",
      "// oxlint-disable-next-line\nexport const = 1;\n",
    ],
    ["with none", "export const = 1;\n"],
  ])("is said to be, and never to have none: %s", (_name, text) => {
    // Act, Assert
    expect(foundIn(text, SRC)).toBe("not-parsed");
  });
});
