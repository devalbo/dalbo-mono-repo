/** From bfg-mono-repo's packages/testing/game-testing/tests/lint/asConst.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { noUnexplainedAsConst } from "@brute-force-games/game-testing/lint";
import { RuleTester } from "oxlint/plugins-dev";

/**
 * The as-const rule (src/lint/closedSetsConst.ts; docs/style-guide.md, code-style-rule-8), through
 * oxlint's own `RuleTester`: an `as const` passes only with its reason on the line above.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("no-unexplained-as-const", noUnexplainedAsConst, {
  valid: [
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
  ],
  invalid: [
    {
      name: "an as const with no callout",
      code: 'const pair = ["a", 1] as const;',
      errors: 1,
    },
    {
      name: "a callout with no reason",
      code: '// as const:\nconst pair = ["a", 1] as const;',
      errors: 1,
    },
    {
      name: "a callout two lines up",
      code: '// as const: too far away\n\nconst pair = ["a", 1] as const;',
      errors: 1,
    },
    {
      name: "a block comment, not a line callout",
      code: '/* as const: wrong kind of comment */\nconst pair = ["a", 1] as const;',
      errors: 1,
    },
    { name: "a <const> with no callout", code: 'const pair = <const>["a", 1];', errors: 1 },
  ],
});
