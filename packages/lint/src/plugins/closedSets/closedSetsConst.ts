/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsConst.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * `as const` only with its reason on the line above (docs/style-guide.md, code-style-rule-8; the
 * user, 2026-10-31: "i want us to avoid as const and attempt code tweaks... there should be a
 * callout that says "I couldn't figure out a better way" or why it's absolutely necessary"). Each
 * callout is a special case for the review after the migration.
 */

/** The callout: `// as const: ` and a reason, with something in it. */
const CALLOUT = /^ ?as const: \S/u;

const MESSAGE =
  "`as const` needs its reason on the line above, `// as const: <why it's needed, or that no better way was found>`: try a typed constant, a z.enum or a union first (code-style-rule-8, docs/style-guide.md).";

/** Whether `type` is the `const` of an `as const` or a `<const>`. */
const isConst = (type: ESTree.TSType): boolean =>
  type.type === "TSTypeReference" &&
  type.typeName.type === "Identifier" &&
  type.typeName.name === "const";

const noUnexplainedAsConst = defineRule({
  create: (context) => {
    /** The lines just below a callout: an `as const` there is explained. */
    const explained = new Set(
      context.sourceCode
        .getAllComments()
        .filter((comment) => comment.type === "Line" && CALLOUT.test(comment.value))
        .map((comment) => comment.loc.end.line + 1),
    );
    const check = (node: ESTree.TSAsExpression | ESTree.TSTypeAssertion): void => {
      if (isConst(node.typeAnnotation) && !explained.has(node.typeAnnotation.loc.start.line)) {
        context.report({ node, message: MESSAGE });
      }
    };
    return { TSAsExpression: check, TSTypeAssertion: check };
  },
});

export { noUnexplainedAsConst };
