import { type Identifier, type Symbol as Named, SyntaxKind, ts, type Type } from "ts-morph";
import type { Code, Text } from "./code.ts";

/** Whether a piece of code reads what may have changed by another moment: a `let`, or what's in an object or a list (slice-064a, Design 6). */

type Piece = Pick<Code, "asKind" | "getKind" | "getParent">;
type NamedPiece = Piece & Pick<Code, "getText">;

/** What a name's said to stand for where it's written: `{ count }`'s is the variable's, and not the property's. */
const symbolOf = (name: Pick<Identifier, "getParentIfKind" | "getSymbol">): Named | undefined => {
  const short = name.getParentIfKind(SyntaxKind.ShorthandPropertyAssignment);
  return short === undefined ? name.getSymbol() : short.getValueSymbol();
};

/** What it stands for: an imported one's is where it's from. */
const standsFor = (node: Piece): Named | undefined => {
  const name = node.asKind(SyntaxKind.Identifier);
  const symbol = name && symbolOf(name);
  return symbol?.getAliasedSymbol() ?? symbol;
};

const STEPS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.PlusPlusToken,
  SyntaxKind.MinusMinusToken,
]);

/** Whether it gives a name a new value: `n = 2`, `n += 1`, `++n`. */
export const isAssigning = (node: Pick<Code, "asKind">): boolean => {
  const sum = node.asKind(SyntaxKind.BinaryExpression)?.getOperatorToken().getKind();
  const step = node.asKind(SyntaxKind.PrefixUnaryExpression)?.getOperatorToken();
  return (
    (sum !== undefined && sum >= SyntaxKind.FirstAssignment && sum <= SyntaxKind.LastAssignment) ||
    (step !== undefined && STEPS.has(step))
  );
};

/** What a name may be written in, in what's given a value: `[n] = …`, `({ a: n } = …)`, `(n) = …`. */
const PATTERNS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ParenthesizedExpression,
  SyntaxKind.ArrayLiteralExpression,
  SyntaxKind.ObjectLiteralExpression,
  SyntaxKind.PropertyAssignment,
  SyntaxKind.ShorthandPropertyAssignment,
  SyntaxKind.SpreadElement,
  SyntaxKind.SpreadAssignment,
]);

/** Whether a name is given a new value where it's written, by an assignment, a step or a loop. */
const isGivenAnother = (node: Pick<Code, "getParentOrThrow">): boolean => {
  const parent = node.getParentOrThrow();
  if (PATTERNS.has(parent.getKind())) return isGivenAnother(parent);
  const sum = parent.asKind(SyntaxKind.BinaryExpression);
  const loop = parent.asKind(SyntaxKind.ForOfStatement) ?? parent.asKind(SyntaxKind.ForInStatement);
  return (
    parent.getKind() === SyntaxKind.PostfixUnaryExpression ||
    loop?.getInitializer() === node ||
    (isAssigning(parent) && (sum === undefined || sum.getLeft() === node))
  );
};

/** Whether what's declared is a parameter that its function gives a new value to, anywhere in it. Another of the same name in there is taken for it: that leaves an await which could have moved, and moves none that couldn't. */
const isRewritten = (
  declared: Pick<Code, "asKind"> & Pick<Identifier, "getFirstAncestorByKind">,
  name: Text,
): boolean =>
  (declared.asKind(SyntaxKind.Parameter) ?? declared.getFirstAncestorByKind(SyntaxKind.Parameter))
    ?.getParent()
    .getDescendantsOfKind(SyntaxKind.Identifier)
    .some((each) => each.getText() === name && isGivenAnother(each)) === true;

/** Whether it's a name that may have been given something else by then: a `let`, a `var`, or a parameter that's written to. One only declared, as JavaScript's own `Error` is, isn't, nor is the name where it's declared. */
const isChangeable = (node: NamedPiece): boolean =>
  (standsFor(node)?.getDeclarations() ?? []).some(
    (each) =>
      each !== node.getParent() &&
      !each.getSourceFile().isDeclarationFile() &&
      (isRewritten(each, node.getText()) ||
        /^(?:let|var)\b/u.test(
          each.getFirstAncestorByKind(SyntaxKind.VariableDeclarationList)?.getText() ?? "",
        )),
  );

const READS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.PropertyAccessExpression,
  SyntaxKind.ElementAccessExpression,
  SyntaxKind.SpreadElement,
  SyntaxKind.SpreadAssignment,
]);

/** Whether it reads a field, `a.b` or `a[0]`, but not the name of what's called; or all of them, by a spread; or which there are, by `in`. */
const readsField = (node: Piece): boolean => {
  const called = node.getParent()?.asKind(SyntaxKind.CallExpression)?.getExpression();
  const sum = node.asKind(SyntaxKind.BinaryExpression)?.getOperatorToken().getKind();
  return called !== node && (READS.has(node.getKind()) || sum === SyntaxKind.InKeyword);
};

const NEVER_CHANGES =
  ts.TypeFlags.StringLike |
  ts.TypeFlags.NumberLike |
  ts.TypeFlags.BigIntLike |
  ts.TypeFlags.BooleanLike |
  ts.TypeFlags.Undefined |
  ts.TypeFlags.Null;

/** Whether a value of this type can't change: a string, a number and their like, one with a brand too. */
const isFixed = (type: Type): boolean => {
  if (type.isUnion()) return type.getUnionTypes().every((each) => isFixed(each));
  if (type.isIntersection()) return type.getIntersectionTypes().some((each) => isFixed(each));
  return (type.getFlags() & NEVER_CHANGES) !== 0;
};

/** Whether it puts into words what may have changed: an object or a list, in a template or by a `+`. */
const saysObject = (node: Piece): boolean => {
  const parent = node.getParent();
  const sum = parent?.asKind(SyntaxKind.BinaryExpression);
  const said =
    sum?.getOperatorToken().getKind() === SyntaxKind.PlusToken
      ? [sum.getLeft(), sum.getRight()]
      : [parent?.asKind(SyntaxKind.TemplateSpan)?.getExpression()];
  return said.some((each) => each !== undefined && each === node && !isFixed(each.getType()));
};

export const readsWhatChanges = (node: NamedPiece): boolean =>
  isChangeable(node) || readsField(node) || saysObject(node);
