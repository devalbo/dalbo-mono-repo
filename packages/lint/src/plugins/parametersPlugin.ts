/** From bfg-mono-repo's tooling/scripts/src/lint/parametersPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * A parameter never has a default value (code-style-rule-48; the user, 2026-11-16: "i don't like
 * default function/method values... i don't want those at all", then "Yes, all defaults" and "Yes,
 * everywhere"; roadmap slice-209). Refused: a default anywhere in a function's parameters, in the
 * list (`limit = 30`), inside a destructured one at any depth (`{ seat = null }`, `{ a: [b = 1]
 * }`), on a constructor's parameter property (`private x = 1`), and in a `catch` binding
 * (`catch ({ message = "" })`). A destructuring default in a `const` isn't a parameter's and
 * passes. The fix: pass the value at each call; or keep the usual case under the old name, calling
 * the full form beside it, which takes the value; or a `…WithDefaults` function taking its choice
 * from a `DEFAULT_…` constant, so every call says a default was taken.
 */

const MESSAGE =
  "A parameter default: pass the value at each call, or keep the usual case under the old name and the full form, taking the value, beside it (code-style-rule-48).";

/** A function, whose `params` are its parameters. */
type Parameterized = ESTree.Function | ESTree.ArrowFunctionExpression;

/** The one part a pattern wraps: a default's target, a property's value, a rest's argument. */
const wrappedOf = (node: ESTree.Node): readonly ESTree.Node[] => {
  if (node.type === "AssignmentPattern") {
    return [node.left];
  }
  if (node.type === "TSParameterProperty") {
    return [node.parameter];
  }
  if (node.type === "Property") {
    return [node.value];
  }
  return node.type === "RestElement" ? [node.argument] : [];
};

/** The parts of a parameter, or of a part of one, that can hold a default; none for a name. */
const partsOf = (node: ESTree.Node): readonly (ESTree.Node | null)[] => {
  if (node.type === "ObjectPattern") {
    return node.properties;
  }
  return node.type === "ArrayPattern" ? node.elements : wrappedOf(node);
};

/** Each default in `node`, a parameter or a part of one, outermost first. */
const defaultsIn = (node: ESTree.Node | null): readonly ESTree.Node[] => {
  if (node === null) {
    return [];
  }
  const inner = partsOf(node).flatMap((part) => defaultsIn(part));
  return node.type === "AssignmentPattern" ? [node, ...inner] : inner;
};

const noDefaults = defineRule({
  create: (context) => {
    const report = (found: readonly ESTree.Node[]): void => {
      for (const node of found) {
        context.report({ node, message: MESSAGE });
      }
    };
    const check = (fn: Parameterized): void => {
      report(fn.params.flatMap((parameter) => defaultsIn(parameter)));
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
      TSDeclareFunction: check,
      TSEmptyBodyFunctionExpression: check,
      CatchClause: (clause) => {
        report(defaultsIn(clause.param));
      },
    };
  },
});

const parametersPlugin = definePlugin({
  meta: { name: "parameters" },
  rules: { "no-defaults": noDefaults },
});

export { noDefaults };
export default parametersPlugin;
