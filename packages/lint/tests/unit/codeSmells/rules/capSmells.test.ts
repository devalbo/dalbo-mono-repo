/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/capSmells.test.ts at 7ce6e0de0. */
import { manifestsOf } from "#tests/helpers/manifests.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";
import { nearFileCapRule, nearFunctionCapRule } from "#src/codeSmells/rules/capSmells.ts";

/**
 * code-smells' rules for code near its cap (src/codeSmells/rules/capSmells.ts; roadmap
 * slice-257): a file at 98% or more of its package's `fileLines`, and a function at 98% or more of
 * its `functionLines`, each by its own package's limits.
 */

/** A package whose own limits are a file's 10 lines and a function's 5: near at 10 and at 5; and one that can't be read. */
const manifests = manifestsOf({
  "/r/tight": {
    limits: {
      fileLines: { most: 10, why: "a test's" },
      functionLines: { most: 5, why: "a test's" },
    },
  },
  "/r/unreadable": null,
});
const IN_PACKAGE = "/r/tight/src/a.ts";

/** `lines` lines of one statement each, ending in a newline. */
const linesOf = (lines: 9 | 10 | 12) => "f();\n".repeat(lines);

/** A function of `lines` lines, its body's statements one a line. */
const functionOf = (lines: 4 | 5) =>
  [
    "export const f = (): void => {",
    ...Array.from({ length: lines - 2 }, () => "  f();"),
    "};",
  ].join("\n");

const NEAR_FILE_CAP_ALLOWED: readonly Allowed[] = [
  { name: "a file under its package's 98%", code: linesOf(9), filename: IN_PACKAGE },
  {
    name: "a short file in no package, by the style guide's 300",
    code: linesOf(12),
    filename: "/elsewhere/a.ts",
  },
  {
    name: "a short file where the package.json can't be read, by the same",
    code: linesOf(12),
    filename: "/r/unreadable/a.ts",
  },
];

const NEAR_FILE_CAP_REFUSED: readonly Refused[] = [
  {
    name: "a file at its package's cap, its last newline ending a line",
    code: linesOf(10),
    filename: IN_PACKAGE,
    errors: [{ message: "a file near its 10-line cap" }],
  },
  {
    name: "a file at its cap with no last newline",
    code: linesOf(10).trimEnd(),
    filename: IN_PACKAGE,
    errors: [{ message: "a file near its 10-line cap" }],
  },
];

describe("near-file-cap", () => {
  it.each(named(NEAR_FILE_CAP_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(nearFileCapRule(manifests), each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NEAR_FILE_CAP_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(nearFileCapRule(manifests), each);

    // Assert
    expect(problem).toBeNull();
  });
});

const NEAR_FUNCTION_CAP_ALLOWED: readonly Allowed[] = [
  { name: "a function under its package's 98%", code: functionOf(4), filename: IN_PACKAGE },
];

const NEAR_FUNCTION_CAP_REFUSED: readonly Refused[] = [
  {
    name: "an arrow function at its package's cap",
    code: functionOf(5),
    filename: IN_PACKAGE,
    errors: [{ message: "a function near its 5-line cap" }],
  },
  {
    name: "a declaration and an expression, each near it",
    code: [
      "function g(): void {",
      "  g();",
      "  g();",
      "  g();",
      "}",
      "export const h = function (): void {",
      "  h();",
      "  h();",
      "  h();",
      "};",
    ].join("\n"),
    filename: IN_PACKAGE,
    errors: [
      { message: "a function near its 5-line cap" },
      { message: "a function near its 5-line cap" },
    ],
  },
];

describe("near-function-cap", () => {
  it.each(named(NEAR_FUNCTION_CAP_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(nearFunctionCapRule(manifests), each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(NEAR_FUNCTION_CAP_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(nearFunctionCapRule(manifests), each);

    // Assert
    expect(problem).toBeNull();
  });
});
