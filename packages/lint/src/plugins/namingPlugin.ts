/** From bfg-mono-repo's tooling/scripts/src/lint/namingPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * A function's name starts lower-case (the user, 2026-11-06, slice-138: "does the linter not catch
 * function names that begin with uppercase letters?", after `ReplacementStateChecked` passed; then
 * 2026-11-07, "include them as part of 138"). eslint's `new-cap` catches such a name only where
 * it's called; this catches it where it's declared. A React component is the exception: in a
 * `.tsx` file, a capitalised function whose body holds JSX, that is declared to return JSX
 * (`JSX.Element`, `ReactElement`, `ReactNode`), or that the file renders as `<Name …>`, is a
 * component and keeps its capital.
 */

const MESSAGE =
  "A function's name starts lower-case: a capital is for types, classes and React components (a .tsx function that renders JSX).";

const isCapitalised = (name: string): boolean => /^[A-Z]/u.test(name);

/** Whether `node` holds JSX anywhere beneath it. */
const holdsJsx = (node: unknown): boolean => {
  if (typeof node !== "object" || node === null) {
    return false;
  }
  if ("type" in node && (node.type === "JSXElement" || node.type === "JSXFragment")) {
    return true;
  }
  return Object.entries(node).some(([key, value]) => key !== "parent" && holdsJsx(value));
};

/** The return types a component is declared with. */
const JSX_RETURN = /^(?:React\.)?(?:JSX\.Element|ReactElement|ReactNode)\b/u;

/**
 * A capitalised function this file declares: the node to report, the body to look in, and the
 * return type it's declared with, if any.
 */
type NamedFunction = {
  readonly name: string;
  readonly at: ESTree.Node;
  readonly body: ESTree.Node;
  readonly returns: ESTree.Node | null;
};

/** A function written as a value: an arrow or a function expression. */
type FunctionValue = ESTree.ArrowFunctionExpression | ESTree.Function;

const functionValueOf = (init: ESTree.Expression | null): FunctionValue | undefined =>
  init?.type === "ArrowFunctionExpression" || init?.type === "FunctionExpression"
    ? init
    : undefined;

/** `name`'s function, kept when the name is capitalised and the function has a body. */
const namedIfCapitalised = (
  name: ESTree.BindingIdentifier,
  fn: FunctionValue,
): NamedFunction | undefined =>
  fn.body !== null && isCapitalised(name.name)
    ? { name: name.name, at: name, body: fn.body, returns: fn.returnType?.typeAnnotation ?? null }
    : undefined;

/** The function `node` declares under a capitalised name, if it declares one. */
const capitalisedFunctionOf = (
  node: ESTree.Function | ESTree.VariableDeclarator,
): NamedFunction | undefined => {
  if (node.type === "VariableDeclarator") {
    const fn = functionValueOf(node.init);
    return node.id.type === "Identifier" && fn !== undefined
      ? namedIfCapitalised(node.id, fn)
      : undefined;
  }
  return node.id === null ? undefined : namedIfCapitalised(node.id, node);
};

/** The name a JSX element is opened by, when it's a plain identifier. */
const renderedName = (node: ESTree.JSXOpeningElement): string | undefined =>
  node.name.type === "JSXIdentifier" ? node.name.name : undefined;

const noCapitalisedFunction = defineRule({
  create: (context) => {
    const found: NamedFunction[] = [];
    const rendered = new Set<string>();
    const keep = (node: ESTree.Function | ESTree.VariableDeclarator): void => {
      const named = capitalisedFunctionOf(node);
      if (named !== undefined) {
        found.push(named);
      }
    };
    const returnsJsx = (returns: ESTree.Node | null): boolean =>
      returns !== null && JSX_RETURN.test(context.sourceCode.getText(returns));
    const isComponent = ({ name, body, returns }: NamedFunction): boolean =>
      context.filename.endsWith(".tsx") &&
      (rendered.has(name) || holdsJsx(body) || returnsJsx(returns));
    return {
      FunctionDeclaration: keep,
      VariableDeclarator: keep,
      JSXOpeningElement: (node) => {
        const name = renderedName(node);
        if (name !== undefined) {
          rendered.add(name);
        }
      },
      "Program:exit": () => {
        for (const named of found.filter((each) => !isComponent(each))) {
          context.report({ node: named.at, message: MESSAGE });
        }
      },
    };
  },
});

const namingPlugin = definePlugin({
  meta: { name: "naming" },
  rules: { "no-capitalised-function": noCapitalisedFunction },
});

export { noCapitalisedFunction };
export default namingPlugin;
