import {
  type AwaitExpression,
  type SourceFile,
  SyntaxKind,
  VariableDeclarationKind,
} from "ts-morph";
import type { Code } from "#src/sweeps/code.ts";

/** Which awaits stand alone, as `flow/await-stands-alone` has it: a `const`'s whole value, a `using`'s or an `await using`'s, a statement of its own, a `return`'s, or an arrow's body; brackets and `as` looked through. */

const LOOKED_THROUGH: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ParenthesizedExpression,
  SyntaxKind.AsExpression,
]);

/** What its parent holds in its place, brackets and `as` looked through. */
export const standingOf = (code: Code): Code => {
  const parent = code.getParentOrThrow();
  return LOOKED_THROUGH.has(parent.getKind()) ? standingOf(parent) : code;
};

/** What declares a name that may be given another value. */
const CHANGES: ReadonlySet<VariableDeclarationKind | undefined> = new Set<
  VariableDeclarationKind | undefined
>([undefined, VariableDeclarationKind.Let, VariableDeclarationKind.Var]);

const isConstValue = (code: Code, parent: Code): boolean => {
  const declaration = parent.asKind(SyntaxKind.VariableDeclaration);
  return (
    declaration?.getInitializer() === code &&
    !CHANGES.has(declaration.getVariableStatement()?.getDeclarationKind())
  );
};

const HOLDS_ALONE: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ArrowFunction,
  SyntaxKind.ExpressionStatement,
  SyntaxKind.ReturnStatement,
]);

const standsAlone = (code: Code): boolean => {
  const parent = code.getParentOrThrow();
  return HOLDS_ALONE.has(parent.getKind()) || isConstValue(code, parent);
};

/** Every await in `file` that doesn't, in the order they run: one inside another first. */
export const awaitsNotAlone = (file: SourceFile): readonly AwaitExpression[] =>
  file
    .getDescendantsOfKind(SyntaxKind.AwaitExpression)
    .filter((awaited) => !standsAlone(standingOf(awaited)))
    .toSorted((one, other) => one.getEnd() - other.getEnd() || other.getStart() - one.getStart());
