import { Node, SyntaxKind, VariableDeclarationKind } from "ts-morph";
import type { AwaitExpression, SourceFile } from "ts-morph";

/**
 * Which `await`s stand alone, as tooling/scripts' `flow/await-stands-alone` judges them
 * (code-style-rule-50): a `const`'s whole value, a statement of its own, a `return`'s value, or an
 * arrow's body, parentheses and `as` looked through. Any other is one the codemod moves.
 */

/**
 * The node `node` stands as: what its parent holds in its place, parentheses and `as` looked
 * through.
 */
const standingOf = (node: Node): Node => {
  const parent = node.getParentOrThrow();
  return Node.isParenthesizedExpression(parent) || Node.isAsExpression(parent)
    ? standingOf(parent)
    : node;
};

/** Whether `node` is the whole value `parent`, a `const`'s declaration, gives its name. */
const isConstValue = (node: Node, parent: Node): boolean => {
  if (!Node.isVariableDeclaration(parent) || parent.getInitializer() !== node) {
    return false;
  }
  const list = parent.getParentOrThrow();
  return (
    list.isKind(SyntaxKind.VariableDeclarationList) &&
    list.getDeclarationKind() === VariableDeclarationKind.Const
  );
};

/** Whether `node`, as its parent holds it, stands alone: an expression an arrow holds is its body. */
const standsAlone = (node: Node): boolean => {
  const parent = node.getParentOrThrow();
  return (
    isConstValue(node, parent) ||
    Node.isArrowFunction(parent) ||
    Node.isExpressionStatement(parent) ||
    Node.isReturnStatement(parent)
  );
};

/** Every `await` in `file` that doesn't stand alone, in the order they're written. */
const awaitsNotAlone = (file: SourceFile): readonly AwaitExpression[] =>
  file
    .getDescendantsOfKind(SyntaxKind.AwaitExpression)
    .filter((awaited) => !standsAlone(standingOf(awaited)));

export { awaitsNotAlone, standingOf };
