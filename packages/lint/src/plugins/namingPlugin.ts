/** From bfg-mono-repo's tooling/scripts/src/lint/namingPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { Context, ESTree } from "@oxlint/plugins";
import type { Name } from "./syntax.ts";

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

const isCapitalised = (name: Name): boolean => /^[A-Z]/u.test(name);

/** Whether `inner` is in `outer`, by where each is in the file. */
const isWithin = (outer: ESTree.Node, inner: ESTree.Node): boolean =>
  outer.range[0] <= inner.range[0] && inner.range[1] <= outer.range[1];

/** The return types a component is declared with. */
const JSX_RETURN = /^(?:React\.)?(?:JSX\.Element|ReactElement|ReactNode)\b/u;

/**
 * A capitalised function this file declares: the node to report, the body to look in, and the
 * return type it's declared with, if any.
 */
type NamedFunction = {
  readonly name: Name;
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

/** The name a JSX element is opened by, when it's a plain identifier; none for another. */
const renderedName = ({ name }: ESTree.JSXOpeningElement): readonly Name[] =>
  name.type === "JSXIdentifier" ? [name.name] : [];

/** What a file has of JSX: each piece of it, and each name it's rendered by. */
interface JsxSeen {
  readonly jsx: ReadonlySet<ESTree.Node>;
  readonly rendered: ReadonlySet<Name>;
}

const isComponentIn = (
  { filename, sourceCode }: Context,
  { jsx, rendered }: JsxSeen,
  { name, body, returns }: NamedFunction,
): boolean =>
  filename.endsWith(".tsx") &&
  (rendered.has(name) ||
    [...jsx].some((each) => isWithin(body, each)) ||
    (returns !== null && JSX_RETURN.test(sourceCode.getText(returns))));

const noCapitalisedFunction = defineRule({
  create: (context) => {
    const found = new Set<NamedFunction>();
    const jsx = new Set<ESTree.Node>();
    const rendered = new Set<Name>();
    const keepJsx = (node: ESTree.Node): void => void jsx.add(node);
    const keep = (node: ESTree.Function | ESTree.VariableDeclarator): void => {
      const named = capitalisedFunctionOf(node);
      if (named !== undefined) {
        found.add(named);
      }
    };

    return {
      FunctionDeclaration: keep,
      VariableDeclarator: keep,
      JSXElement: keepJsx,
      JSXFragment: keepJsx,
      JSXOpeningElement: (node) => {
        for (const name of renderedName(node)) {
          rendered.add(name);
        }
      },
      "Program:exit": () => {
        for (const named of found) {
          if (!isComponentIn(context, { jsx, rendered }, named)) {
            context.report({ node: named.at, message: MESSAGE });
          }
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
