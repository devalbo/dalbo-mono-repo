import { freeTextSchema } from "@brute-force-games/brands";
import type { FreeText } from "@brute-force-games/brands";
import { Node, SyntaxKind, ts } from "ts-morph";
import type { ArrowFunction, CallExpression, Statement, StatementedNode } from "ts-morph";

/**
 * Where an `await` moves to, and whether it may: into a `const` on the line before the statement
 * holding it, or, in an arrow whose body is an expression, at the top of that body made a block.
 * Refused where moving it would change what runs, or when: inside a part of a statement that runs
 * more than once or only sometimes (a loop's test or step, a branch's body without braces), outside
 * any statement (a parameter's or a field's value), or after something in its statement that does
 * something first (a call, an assignment, another `await`), which would then run after it.
 */

/** Where the `const` goes: before a statement, or at the top of an arrow's body. */
type Place =
  | { readonly kind: "statement"; readonly statement: Statement; readonly holder: StatementedNode }
  | { readonly kind: "arrow"; readonly arrow: ArrowFunction }
  | { readonly kind: "refused"; readonly why: FreeText };

/** What a moved `await` would run before: a node whose running does something. */
const DOING_KINDS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.NewExpression,
  SyntaxKind.AwaitExpression,
  SyntaxKind.TaggedTemplateExpression,
  SyntaxKind.DeleteExpression,
  SyntaxKind.YieldExpression,
  SyntaxKind.PostfixUnaryExpression,
]);

/**
 * The name a call calls by: its function's, or its method's (`PlayerIdToolbox.assertId` by
 * `assertId`).
 */
const calledBy = (call: CallExpression): string => {
  const callee = call.getExpression();
  return Node.isPropertyAccessExpression(callee) ? callee.getName() : callee.getText();
};

/**
 * Calls that only work a value out, by the name they call by: a test's `expect(…)`, which holds its
 * value for the matcher after it, and those `--pure` names.
 */
type PureCalls = ReadonlySet<string>;

/**
 * Whether running `node` itself does something: a call (but a pure one), an assignment, `++` or
 * `--`.
 */
const doesSomething = (node: Node, pure: PureCalls): boolean => {
  if (Node.isCallExpression(node)) {
    const called = calledBy(node);
    return called !== "expect" && !pure.has(called);
  }
  return DOING_KINDS.has(node.getKind()) || stepsOrAssigns(node);
};

/** Whether `node` is a `++` or `--`, before its operand, or an assignment. */
const stepsOrAssigns = (node: Node): boolean => {
  if (Node.isPrefixUnaryExpression(node)) {
    const operator = node.getOperatorToken();
    return operator === SyntaxKind.PlusPlusToken || operator === SyntaxKind.MinusMinusToken;
  }
  if (!Node.isBinaryExpression(node)) {
    return false;
  }
  const operator = node.getOperatorToken().getKind();
  return operator >= SyntaxKind.FirstAssignment && operator <= SyntaxKind.LastAssignment;
};

/** A place refused, and why. */
const refusedFor = (words: string): Place => ({
  kind: "refused",
  why: freeTextSchema.parse(words),
});

/** Whether `each`, inside `node`, is inside a function written in `node`, which runs nothing. */
const inFunctionWithin = (each: Node, node: Node): boolean =>
  Node.isFunctionLikeDeclaration(
    each.getFirstAncestor(
      (ancestor) => ancestor === node || Node.isFunctionLikeDeclaration(ancestor),
    ),
  );

/** The first thing in `node` whose running does something: a function written there runs nothing. */
const firstDoing = (node: Node, pure: PureCalls): Node | undefined =>
  [node, ...node.getDescendants()].find(
    (each) => doesSomething(each, pure) && (each === node || !inFunctionWithin(each, node)),
  );

/** What runs first, said: a call by its name, anything else by its first line. */
const saidOf = (node: Node): string =>
  Node.isCallExpression(node) ? `${calledBy(node)}(…)` : node.getText().replace(/\n[\s\S]*/u, "");

/** What, written before `child` in `parent`, runs before it and does something; if anything. */
const runningBefore = (parent: Node, child: Node, pure: PureCalls): Node | undefined =>
  parent
    .forEachChildAsArray()
    .filter((each) => each.getEnd() <= child.getStart())
    .map((each) => firstDoing(each, pure))
    .find((each) => each !== undefined);

/** Operators whose right side runs only sometimes: `&&`, `||`, `??`, and their assignments. */
const SOMETIMES_KINDS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.AmpersandAmpersandToken,
  SyntaxKind.BarBarToken,
  SyntaxKind.QuestionQuestionToken,
  SyntaxKind.AmpersandAmpersandEqualsToken,
  SyntaxKind.BarBarEqualsToken,
  SyntaxKind.QuestionQuestionEqualsToken,
]);

/**
 * Whether `child`, as `parent`'s part, runs only sometimes: an operator's right side that runs only
 * as its left decides (`running ??= await start()`), a `?:`'s branch, or an optional call's
 * arguments, which run only if what it calls is there.
 */
const runsSometimes = (parent: Node, child: Node): boolean => {
  if (Node.isBinaryExpression(parent)) {
    return parent.getRight() === child && SOMETIMES_KINDS.has(parent.getOperatorToken().getKind());
  }
  if (Node.isConditionalExpression(parent)) {
    return parent.getCondition() !== child;
  }
  return (
    Node.isCallExpression(parent) &&
    parent.getExpression() !== child &&
    (parent.getFlags() & ts.NodeFlags.OptionalChain) !== 0
  );
};

/** Statements whose every part runs once, first to last. */
const STRAIGHT_KINDS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ExpressionStatement,
  SyntaxKind.VariableStatement,
  SyntaxKind.ReturnStatement,
  SyntaxKind.ThrowStatement,
]);

/** Whether `inner`, `statement`'s part holding the `await`, runs once, before the rest of it. */
const runsOnceFirst = (statement: Statement, inner: Node): boolean => {
  if (STRAIGHT_KINDS.has(statement.getKind())) {
    return true;
  }
  if (statement.isKind(SyntaxKind.ForOfStatement) || statement.isKind(SyntaxKind.ForInStatement)) {
    return statement.getExpression() === inner;
  }
  return statement.isKind(SyntaxKind.ForStatement) && statement.getInitializer() === inner;
};

/** The place for a `const` before `statement`, holding the part `inner` of it. */
const placeAt = (statement: Statement, inner: Node): Place => {
  const holder = statement.getParentOrThrow();
  if (!Node.isStatemented(holder)) {
    return refusedFor("a statement that's a branch's or a loop's body without braces");
  }
  return runsOnceFirst(statement, inner)
    ? { kind: "statement", statement, holder }
    : refusedFor(`in a ${statement.getKindName()}'s part that runs more than once`);
};

/**
 * Why an `await` inside `child` can't move past `parent`: what in `parent` runs before it, or that
 * `child` runs only sometimes; or nothing, when it can.
 */
const heldBackBy = (child: Node, parent: Node, pure: PureCalls): string | undefined => {
  const before = runningBefore(parent, child, pure);
  if (before !== undefined) {
    return `${saidOf(before)} runs before it`;
  }
  return runsSometimes(parent, child) ? "in a part that runs only sometimes" : undefined;
};

/** Where an `await` inside `child` moves to, walking up from `parent`, `child`'s parent. */
const placeFrom = (child: Node, parent: Node, pure: PureCalls): Place => {
  const heldBack = heldBackBy(child, parent, pure);
  if (heldBack !== undefined) {
    return refusedFor(heldBack);
  }
  if (Node.isArrowFunction(parent) && parent.getBody() === child) {
    return { kind: "arrow", arrow: parent };
  }
  if (Node.isStatement(parent)) {
    return placeAt(parent, child);
  }
  if (Node.isFunctionLikeDeclaration(parent) || Node.isPropertyDeclaration(parent)) {
    return refusedFor("outside any statement");
  }
  return placeFrom(parent, parent.getParentOrThrow(), pure);
};

/** Where `standing`, an `await` as its parent holds it, moves to; or why it can't. */
const placeOf = (standing: Node, pure: PureCalls): Place =>
  placeFrom(standing, standing.getParentOrThrow(), pure);

export type { Place, PureCalls };
export { placeOf };
