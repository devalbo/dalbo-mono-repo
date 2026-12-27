/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/commentSmells.test.ts at 7ce6e0de0. */
import { smelly, tester } from "#tests/helpers/ruleTester.ts";
import {
  lintDisableRule,
  mutableRule,
  tsSuppressionRule,
} from "#src/codeSmells/rules/commentSmells.ts";

/**
 * code-smells' rules on comments (src/codeSmells/rules/commentSmells.ts): a ts directive, a
 * lint-disable, and a field or list written in place, by its `@mutable` tag outside tests and its
 * missing `readonly` in them.
 */

/** A test's file and a source file, by path. */
const TEST_FILE = "/repo/p/tests/a.test.ts";
const SOURCE_FILE = "/repo/p/src/a.ts";

tester.run("ts-suppression", tsSuppressionRule, {
  valid: [
    { name: "a comment mentioning one", code: "// we never write a ts-ignore here\nconst a = 1;" },
    { name: "a string holding one", code: 'const a = "// @ts-ignore";' },
  ],
  invalid: [
    smelly("a ts-ignore", "// @ts-ignore\nconst a: N = b;", 1),
    smelly("an expect-error", "/* @ts-expect-error: wrong on purpose */\nconst a: N = b;", 1),
  ],
});

tester.run("lint-disable", lintDisableRule, {
  valid: [{ name: "a comment mentioning one", code: "// no disables here\nconst a = 1;" }],
  invalid: [
    smelly(
      "an oxlint disable",
      "// oxlint-disable-next-line no-console -- why\nconsole.log(1);",
      1,
    ),
    smelly("an eslint disable", "/* eslint-disable no-console */\nconsole.log(1);", 1),
  ],
});

tester.run("mutable", mutableRule, {
  valid: [
    {
      name: "a readonly field in a test",
      code: "interface A { readonly n: N }",
      filename: TEST_FILE,
    },
    {
      name: "a mutable field in source, which the lint refuses",
      code: "interface A { n: N }",
      filename: SOURCE_FILE,
    },
  ],
  invalid: [
    smelly(
      "each @mutable tag in source",
      "/** @mutable written as it's read, @mutable twice */\ninterface A { n: N }",
      2,
      SOURCE_FILE,
    ),
    smelly("a field and a list without readonly in a test", "interface A { n: N[] }", 2, TEST_FILE),
  ],
});
