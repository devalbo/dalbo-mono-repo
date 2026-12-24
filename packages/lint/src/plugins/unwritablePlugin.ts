/** From bfg-mono-repo's tooling/scripts/src/lint/unwritablePlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";

/**
 * "First, make the impossible case unwritable"
 * (docs/imported/bfg-core/devalbo-principles/architecture/DESIGN_AND_DEVELOPMENT.md): code that
 * guards a case the types should have ruled out is flagged where it's written. A `default:` that
 * only proves a switch total is `typescript/switch-exhaustiveness-check`'s to refuse, with
 * `allowDefaultCaseForExhaustiveSwitch: false` (the user, 2026-11-07, slice-138a: "Replace with the
 * standard").
 */

const PRINCIPLE = "DESIGN_AND_DEVELOPMENT.md, First, make the impossible case unwritable";

/** Rules code refuses with a typed value, or makes the case unwritable; it never throws. */
const noThrow = defineRule({
  create: (context) => ({
    ThrowStatement: (node) => {
      context.report({
        node,
        message: `Game rules don't throw: return a typed refusal for a real case, or make an impossible one unwritable (${PRINCIPLE}).`,
      });
    },
  }),
});

export { noThrow };
export default definePlugin({
  meta: { name: "unwritable" },
  rules: { "no-throw": noThrow },
});
