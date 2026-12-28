import {
  type SourceFile,
  SyntaxKind,
  VariableDeclarationKind,
  type VariableStatement,
} from "ts-morph";
import type { Code } from "#src/sweeps/code.ts";
import { type Edit, pieceOf } from "#src/sweeps/edits.ts";

/** `const [a, b] = [await x(), y]`, a list taken apart only to name its items: a `const` for each, so each await has the name it was given (slice-064a, Design 8). */

/** An item of the list, and the name it was given. */
interface Named {
  readonly name: Code;
  readonly item: Code;
}

type Parts = Pick<
  VariableStatement,
  | "getDeclarationKind"
  | "getDeclarations"
  | "getDescendants"
  | "getEnd"
  | "getModifiers"
  | "getStart"
>;

/** Whether it's a name alone, with no rest and no default. */
const isName = (element: Code): boolean => {
  const binding = element.asKind(SyntaxKind.BindingElement);
  return (
    binding?.getDotDotDotToken() === undefined &&
    binding?.getInitializer() === undefined &&
    binding?.getNameNode().getKind() === SyntaxKind.Identifier
  );
};

/** A `const` alone in its statement, with no type written. */
const onlyConst = (statement: Parts) => {
  const [declaration, ...others] = statement.getDeclarations();
  const isConst = statement.getDeclarationKind() === VariableDeclarationKind.Const;
  const isTyped = declaration?.getTypeNode() !== undefined;
  return isConst && !isTyped && others.length === 0 ? declaration : undefined;
};

/** Whether it has a comment that's in none of `kept`, which would be lost. */
const losesComment = (statement: Parts, kept: readonly Code[]): boolean =>
  statement
    .getDescendants()
    .flatMap((each) => [...each.getLeadingCommentRanges(), ...each.getTrailingCommentRanges()])
    .filter((each) => each.getPos() >= statement.getStart() && each.getEnd() <= statement.getEnd())
    .some(
      (comment) =>
        !kept.some(
          (each) => each.getStart() <= comment.getPos() && comment.getEnd() <= each.getEnd(),
        ),
    );

/** The names a list's taken apart into, and what's in the list; none for anything else. */
const sidesOf = (declaration: Code | undefined) => {
  const parts = declaration?.asKind(SyntaxKind.VariableDeclaration);
  const names = parts?.getNameNode().asKind(SyntaxKind.ArrayBindingPattern)?.getElements();
  const items = parts?.getInitializerIfKind(SyntaxKind.ArrayLiteralExpression)?.getElements();
  return names === undefined || items === undefined ? { names: [], items: [] } : { names, items };
};

/** Each item with its name; none where it's anything more: a type written, a rest, a default, a hole, a spread, an `export`, or a comment of the list's own. */
const namedItems = (statement: Parts): readonly Named[] => {
  const { names, items } = sidesOf(onlyConst(statement));
  const isPlain =
    names.length === items.length &&
    statement.getModifiers().length === 0 &&
    !losesComment(statement, [...names, ...items]) &&
    names.every((each) => isName(each)) &&
    items.every((each) => each.getKind() !== SyntaxKind.SpreadElement);
  return isPlain
    ? items.flatMap((item, at) => names.slice(at, at + 1).map((name) => ({ name, item })))
    : [];
};

/** A list's edit, and how many of its items are an await that stands alone after it. */
export interface ListApart {
  readonly edit: Edit;
  readonly awaits: readonly Code[];
}

export const listsApart = (file: SourceFile): readonly ListApart[] =>
  file
    .getDescendantsOfKind(SyntaxKind.VariableStatement)
    .map((statement) => ({ statement, items: namedItems(statement) }))
    .map(({ statement, items }) => ({
      edit: {
        ...pieceOf(statement),
        text: items
          .map(({ name, item }) => `const ${name.getText()} = ${item.getText()};`)
          .join("\n"),
      },
      awaits: items
        .map(({ item }) => item)
        .filter((item) => item.getKind() === SyntaxKind.AwaitExpression),
    }))
    .filter(({ awaits }) => awaits.length > 0);
