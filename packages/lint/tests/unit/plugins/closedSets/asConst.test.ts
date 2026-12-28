/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/asConst.test.ts at 7ce6e0de0. */
import { noUnexplainedAsConst } from "#src/plugins/closedSets/closedSetsConst.ts";
import { type Allowed, named, problemWith, type Refused } from "#tests/helpers/problemWith.ts";
import { describe, expect, it } from "vitest";

/**
 * The as-const rule (src/plugins/closedSetsConst.ts; docs/style-guide.md, code-style-rule-8), through
 * oxlint's own `RuleTester`: an `as const` passes only with its reason on the line above.
 */

const ALLOWED: readonly Allowed[] = [
  {
    name: "an as const with its reason on the line above",
    code: '// as const: a tuple type the reader needs, and no typed constant gives one\nconst pair = ["a", 1] as const;',
  },
  {
    name: "a <const> with its reason on the line above",
    code: '// as const: the same, written as an assertion\nconst pair = <const>["a", 1];',
  },
  { name: "another type assertion", code: "const n = value as number;" },
  { name: "a typed constant", code: 'const sides: readonly ("a" | "b")[] = ["a", "b"];' },
];

const REFUSED: readonly Refused[] = [
  {
    name: "an as const with no callout",
    code: 'const pair = ["a", 1] as const;',
    errors: [{ message: /needs its reason/u }],
  },
  {
    name: "a callout with no reason",
    code: '// as const:\nconst pair = ["a", 1] as const;',
    errors: [{ message: /needs its reason/u }],
  },
  {
    name: "a callout two lines up",
    code: '// as const: too far away\n\nconst pair = ["a", 1] as const;',
    errors: [{ message: /needs its reason/u }],
  },
  {
    name: "a block comment, not a line callout",
    code: '/* as const: wrong kind of comment */\nconst pair = ["a", 1] as const;',
    errors: [{ message: /needs its reason/u }],
  },
  {
    name: "a <const> with no callout",
    code: 'const pair = <const>["a", 1];',
    errors: [{ message: /needs its reason/u }],
  },
];

describe("no-unexplained-as-const", () => {
  it.each(named(ALLOWED))("lets by: %s", (_name, each) => {
    // Act
    const problem = problemWith(noUnexplainedAsConst, each);

    // Assert
    expect(problem).toBeNull();
  });

  it.each(named(REFUSED))("refuses: %s", (_name, each) => {
    // Act
    const problem = problemWith(noUnexplainedAsConst, each);

    // Assert
    expect(problem).toBeNull();
  });
});
