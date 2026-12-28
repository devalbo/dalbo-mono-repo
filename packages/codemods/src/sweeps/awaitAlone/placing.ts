import { nonEmptyFreeText } from "dalbo-brands";
import { Node, SyntaxKind, ts } from "ts-morph";
import type { Left } from "#src/codemod.contract.ts";
import { type Code, isFunction } from "#src/sweeps/code.ts";
import type { IsPure } from "#src/sweeps/pure.ts";
import { type IsMoved, wouldRunBefore } from "#src/sweeps/running.ts";

/**
 * Where an await moves to: a `const` before the statement that has it, or first in an arrow's body, made a block (slice-064a, Design 8). It's left where, moved, it
 * would run before something it runs after now, or run when it mightn't have.
 */

type Order = Extract<Left["left"], { readonly why: "order" }>;

export type Place =
  | { readonly kind: "statement"; readonly at: Code }
  | { readonly kind: "arrow"; readonly at: Code }
  | { readonly kind: "left"; readonly left: Order };

/** What an await's place goes by: which calls are pure, and what's moving before it already. */
export interface Moving {
  readonly isPure: IsPure;
  readonly isMoved: IsMoved;
}

const beforeSchema = nonEmptyFreeText("what it would run before");

const leftBefore = (node: Code): Place => ({
  kind: "left",
  left: { why: "order", before: beforeSchema.parse(node.getText().split("\n")[0]) },
});

/** Operators whose right side runs only as the left decides. */
const DECIDES: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.AmpersandAmpersandToken,
  SyntaxKind.BarBarToken,
  SyntaxKind.QuestionQuestionToken,
  SyntaxKind.AmpersandAmpersandEqualsToken,
  SyntaxKind.BarBarEqualsToken,
  SyntaxKind.QuestionQuestionEqualsToken,
]);

const isOptional = (node: Code): boolean => (node.getFlags() & ts.NodeFlags.OptionalChain) !== 0;

const TAKES_APART: ReadonlySet<SyntaxKind | undefined> = new Set<SyntaxKind>([
  SyntaxKind.ObjectLiteralExpression,
  SyntaxKind.ArrayLiteralExpression,
]);

/** The value that's given by an `=` to what `child` takes it apart by, as `box` in `({ a = 1 } = box)`. */
const assignedTo = (parent: Code, child: Code): Code | undefined => {
  const sum = parent.asKind(SyntaxKind.BinaryExpression);
  const isTaken =
    sum?.getLeft() === child &&
    sum.getOperatorToken().getKind() === SyntaxKind.EqualsToken &&
    TAKES_APART.has(child.getKind());
  return isTaken ? sum.getRight() : undefined;
};

/** What runs before all of `child`, where that's what a value is taken apart by: a default in it runs only where there's none. */
const takenFrom = (parent: Code, child: Code): Code | undefined => {
  const declared = parent.asKind(SyntaxKind.VariableDeclaration);
  return declared?.getNameNode() === child
    ? (declared.getInitializer() ?? child)
    : assignedTo(parent, child);
};

/** What decides whether `child` runs at all, in `parent`; nothing where it always does. */
const deciderOf = (parent: Code, child: Code): Code | undefined => {
  const sum = parent.asKind(SyntaxKind.BinaryExpression);
  if (sum?.getRight() === child && DECIDES.has(sum.getOperatorToken().getKind())) {
    return sum.getLeft();
  }
  const choice = parent.asKind(SyntaxKind.ConditionalExpression)?.getCondition();
  const called = isOptional(parent) ? parent.forEachChildAsArray()[0] : undefined;
  return [choice, called].find((each) => each !== undefined && each !== child);
};

/** One declared before it in the same statement, which a `const` before them all couldn't use. */
const declaredBefore = (parent: Code, child: Code): Code | undefined => {
  const [first] = parent.asKind(SyntaxKind.VariableDeclarationList)?.getDeclarations() ?? [];
  return first === child ? undefined : first;
};

/** The first thing written before `child` in `parent` that it would run before. */
const heldBackBy = (parent: Code, child: Code, moving: Moving): Order | undefined =>
  parent
    .forEachChildAsArray()
    .filter((each) => each.getEnd() <= child.getStart())
    .map((each) => wouldRunBefore(each, moving.isPure, moving.isMoved))
    .find((each) => each !== undefined);

/** Statements whose every part runs once, in order. */
const STRAIGHT: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ExpressionStatement,
  SyntaxKind.VariableStatement,
  SyntaxKind.ReturnStatement,
  SyntaxKind.ThrowStatement,
]);

/** Whether `inner`, a part of `statement`, runs once, and before any other: a question's or a list's, or where a loop starts. */
const runsOnceFirst = (statement: Code, inner: Code): boolean =>
  STRAIGHT.has(statement.getKind()) ||
  [
    statement.asKind(SyntaxKind.ForStatement)?.getInitializer(),
    statement.asKind(SyntaxKind.ForOfStatement)?.getExpression(),
    statement.asKind(SyntaxKind.ForInStatement)?.getExpression(),
    statement.asKind(SyntaxKind.IfStatement)?.getExpression(),
    statement.asKind(SyntaxKind.SwitchStatement)?.getExpression(),
  ].some((each) => each === inner);

/** What a list of statements is in. A `switch`'s case isn't one: a `const` in it is seen by the others. */
const HOLDERS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.Block,
  SyntaxKind.SourceFile,
]);

/** Before `statement`; not where it's a branch or a loop's body with no braces, an `else if` among them. */
const placeAt = (statement: Code, inner: Code): Place => {
  const holder = statement.getParentOrThrow();
  if (!HOLDERS.has(holder.getKind())) return leftBefore(holder);
  return runsOnceFirst(statement, inner)
    ? { kind: "statement", at: statement }
    : leftBefore(statement);
};

/** Where an await in `child` moves to, walking up. */
export const placeOf = (child: Code, moving: Moving): Place => {
  const parent = child.getParentOrThrow();
  const held = heldBackBy(parent, child, moving);
  if (held !== undefined) return { kind: "left", left: held };
  const decider = [takenFrom, deciderOf, declaredBefore]
    .map((each) => each(parent, child))
    .find((each) => each !== undefined);
  if (decider !== undefined) return leftBefore(decider);
  if (parent.asKind(SyntaxKind.ArrowFunction)?.getBody() === child) {
    return { kind: "arrow", at: child };
  }
  if (Node.isStatement(parent)) return placeAt(parent, child);
  return isFunction(parent) || parent.getKind() === SyntaxKind.PropertyDeclaration
    ? leftBefore(parent)
    : placeOf(parent, moving);
};
