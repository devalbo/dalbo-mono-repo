/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/capSmells.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RuleTester } from "oxlint/plugins-dev";
import { nearFileCapRule, nearFunctionCapRule } from "#src/ratchets/codeSmells/capSmells.ts";

/**
 * code-smells' rules for code near its cap (src/ratchets/codeSmells/capSmells.ts; roadmap
 * slice-257): a file at 98% or more of its package's `fileLines`, and a function at 98% or more of
 * its `functionLines`, each by its own package's limits.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

/** A package whose own limits are a file's 10 lines and a function's 5: near at 10 and at 5. */
const tightPackage = () => {
  const folder = mkdtempSync(join(tmpdir(), "bfg-near-cap-"));
  mkdirSync(join(folder, "src"));
  writeFileSync(
    join(folder, "package.json"),
    JSON.stringify({
      name: "@t/tight",
      limits: {
        fileLines: { most: 10, why: "a test's" },
        functionLines: { most: 5, why: "a test's" },
      },
    }),
  );
  return folder;
};
const PACKAGE = tightPackage();
const IN_PACKAGE = join(PACKAGE, "src", "a.ts");

/** `lines` lines of one statement each, ending in a newline. */
const linesOf = (lines: 9 | 10 | 12) => "f();\n".repeat(lines);

/** A function of `lines` lines, its body's statements one a line. */
const functionOf = (lines: 4 | 5) =>
  [
    "export const f = (): void => {",
    ...Array.from({ length: lines - 2 }, () => "  f();"),
    "};",
  ].join("\n");

tester.run("near-file-cap", nearFileCapRule, {
  valid: [
    { name: "a file under its package's 98%", code: linesOf(9), filename: IN_PACKAGE },
    {
      name: "a short file in no package, by the style guide's 300",
      code: linesOf(12),
      filename: join(tmpdir(), "bfg-no-package", "a.ts"),
    },
  ],
  invalid: [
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
  ],
});

tester.run("near-function-cap", nearFunctionCapRule, {
  valid: [
    { name: "a function under its package's 98%", code: functionOf(4), filename: IN_PACKAGE },
  ],
  invalid: [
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
  ],
});
