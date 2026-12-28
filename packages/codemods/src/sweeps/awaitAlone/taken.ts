import { type AwaitExpression, SymbolFlags, SyntaxKind } from "ts-morph";
import { type Code, isFunction, type Text } from "#src/sweeps/code.ts";

/** The names a new `const` can't have: one the function it's in uses anywhere, or that's declared around it in its file (slice-064a, Design 8). */

/** Where a moved await's `const` is seen: its own function, or its file at the top; and the names used there or declared around it. */
export interface Reach {
  readonly own: Code;
  readonly names: ReadonlySet<Text>;
}

/** What has a name of its own that's no variable's. One with a word before its name, as `readonly`, is taken for a variable's, and costs a name at most. */
const NAMED: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.PropertyAssignment,
  SyntaxKind.PropertyDeclaration,
  SyntaxKind.PropertySignature,
  SyntaxKind.MethodDeclaration,
  SyntaxKind.MethodSignature,
]);

/** Whether it's a member's name, a property's or a method's. */
const isMembers = (identifier: Code): boolean => {
  const parent = identifier.getParentOrThrow();
  const name =
    parent.asKind(SyntaxKind.PropertyAccessExpression)?.getNameNode() ??
    parent.asKind(SyntaxKind.QualifiedName)?.getRight();
  return (
    name === identifier ||
    (NAMED.has(parent.getKind()) && parent.forEachChildAsArray()[0] === identifier)
  );
};

export const reachOf = (awaited: AwaitExpression): Reach => {
  const file = awaited.getSourceFile();
  const own = awaited.getFirstAncestorOrThrow(
    (each) => isFunction(each) || each.getKind() === SyntaxKind.SourceFile,
  );
  const around = awaited
    .getSymbolsInScope(SymbolFlags.Value | SymbolFlags.Alias)
    .filter((symbol) =>
      symbol
        .getDeclarations()
        .some((each) => each.getSourceFile().getFilePath() === file.getFilePath()),
    )
    .map((symbol) => symbol.getName());
  const used = own
    .getDescendantsOfKind(SyntaxKind.Identifier)
    .filter((each) => !isMembers(each))
    .map((each) => each.getText());
  return { own, names: new Set([...around, ...used]) };
};

const isAround = (outer: Code, inner: Code): boolean =>
  outer === inner || inner.getAncestors().some((each) => each === outer);

/** A name given already, and where its `const` is seen. */
interface Given {
  readonly name: Text;
  readonly reach: Reach;
}

/** `reach`'s names, and those given already to a `const` it would hide, or be hidden by. */
export const takenIn = (reach: Reach, given: readonly Given[]): ReadonlySet<Text> =>
  new Set([
    ...reach.names,
    ...given
      .filter((each) => isAround(each.reach.own, reach.own) || isAround(reach.own, each.reach.own))
      .map(({ name }) => name),
  ]);
