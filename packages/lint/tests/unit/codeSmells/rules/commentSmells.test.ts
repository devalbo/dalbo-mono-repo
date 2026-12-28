/** From bfg-mono-repo's tooling/scripts/tests/ratchets/codeSmells/commentSmells.test.ts at 7ce6e0de0. */
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { smelly } from "#tests/helpers/smelly.ts";
import { describe, expect, it } from "vitest";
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

const TS_SUPPRESSION_ALLOWED: readonly Allowed[] = [
  { name: "a comment mentioning one", code: "// we never write a ts-ignore here\nconst a = 1;" },
  { name: "a string holding one", code: 'const a = "// @ts-ignore";' },
];

const TS_SUPPRESSION_REFUSED: readonly Refused[] = [
  smelly("a ts-ignore", "// @ts-ignore\nconst a: N = b;", 1),
  smelly("an expect-error", "/* @ts-expect-error: wrong on purpose */\nconst a: N = b;", 1),
];

describe("ts-suppression", () => {
  it.each(named(TS_SUPPRESSION_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(tsSuppressionRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(TS_SUPPRESSION_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(tsSuppressionRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const LINT_DISABLE_ALLOWED: readonly Allowed[] = [
  { name: "a comment mentioning one", code: "// no disables here\nconst a = 1;" },
];

const LINT_DISABLE_REFUSED: readonly Refused[] = [
  smelly("an oxlint disable", "// oxlint-disable-next-line no-console -- why\nconsole.log(1);", 1),
  smelly("an eslint disable", "/* eslint-disable no-console */\nconsole.log(1);", 1),
];

describe("lint-disable", () => {
  it.each(named(LINT_DISABLE_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(lintDisableRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(LINT_DISABLE_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(lintDisableRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});

const MUTABLE_ALLOWED: readonly Allowed[] = [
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
];

const MUTABLE_REFUSED: readonly Refused[] = [
  smelly(
    "each @mutable tag in source",
    "/** @mutable written as it's read, @mutable twice */\ninterface A { n: N }",
    2,
    SOURCE_FILE,
  ),
  smelly("a field and a list without readonly in a test", "interface A { n: N[] }", 2, TEST_FILE),
];

describe("mutable", () => {
  it.each(named(MUTABLE_ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(mutableRule, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(MUTABLE_REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(mutableRule, each);

    // Assert
    expect(problem).toBeNull();
  });
});
