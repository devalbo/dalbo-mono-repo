/** From bfg-mono-repo's tooling/scripts/tests/lint/plugins/unwritablePlugin.test.ts at 7ce6e0de0. */
// @vitest-environment node
import { RuleTester } from "oxlint/plugins-dev";
import { noThrow } from "#src/lint/unwritablePlugin.ts";

/**
 * The "unwritable" lint rule (src/lint/unwritablePlugin.ts; DESIGN_AND_DEVELOPMENT.md, First, make
 * the impossible case unwritable), through oxlint's own `RuleTester`: each rule parsed and run by
 * oxlint on valid and invalid TypeScript, so the tests also prove the rule reads oxlint's syntax
 * tree as it really is. Each case is a Vitest test.
 */

const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } });

tester.run("no-throw", noThrow, {
  valid: [
    {
      name: "making or returning an error, without throwing it",
      code: [
        'export const failure = (): Error => new Error("refused");',
        'export const refused = { kind: "refused", refusals: [{ code: "game-over" }] };',
      ].join("\n"),
    },
  ],
  invalid: [
    {
      name: "a throw in a function",
      code: [
        "export function first(xs: readonly number[]): number {",
        "  const x = xs[0];",
        "  if (x === undefined) {",
        '    throw new Error("can\'t happen");',
        "  }",
        "  return x;",
        "}",
      ].join("\n"),
      errors: [{ message: /Game rules don't throw/u, line: 4 }],
    },
    {
      name: "a throw nested in an arrow function",
      code: 'export const later = (): (() => void) => () => {\n  throw new TypeError("nested");\n};',
      errors: [{ message: /Game rules don't throw/u, line: 2 }],
    },
  ],
});
