import { type Identifier, type Symbol as Named, SyntaxKind, ts, type Type } from "ts-morph";
import type { Code } from "./code.ts";

/** Whether a piece of code reads what may have changed by another moment: a `let`, or what's in an object or a list (slice-064a, Design 6). */

type Piece = Pick<Code, "asKind" | "getKind" | "getParent">;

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

/** Whether it's a name that's a `let` or a `var`, which may have been given something else by then; one only declared, as JavaScript's own `Error` is, isn't, nor is the name where it's declared. */
const isChangeable = (node: Piece): boolean =>
  (standsFor(node)?.getDeclarations() ?? []).some(
    (each) =>
      each !== node.getParent() &&
      !each.getSourceFile().isDeclarationFile() &&
      /^(?:let|var)\b/u.test(
        each.getFirstAncestorByKind(SyntaxKind.VariableDeclarationList)?.getText() ?? "",
      ),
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

/** Whether it puts into words what may have changed: an object or a list in a template. */
const saysObject = (node: Piece): boolean => {
  const said = node.getParent()?.asKind(SyntaxKind.TemplateSpan)?.getExpression();
  return said !== undefined && said === node && !isFixed(said.getType());
};

export const readsWhatChanges = (node: Piece): boolean =>
  isChangeable(node) || readsField(node) || saysObject(node);
