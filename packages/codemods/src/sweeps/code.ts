import { type Node, SyntaxKind } from "ts-morph";

/** A piece of the code, whatever kind it is: what a codemod asks of one (slice-064a). */
export type Code = Pick<
  Node,
  | "asKind"
  | "forEachChildAsArray"
  | "getAncestors"
  | "getDescendantsOfKind"
  | "getEnd"
  | "getFlags"
  | "getKind"
  | "getParent"
  | "getParentIfKind"
  | "getParentOrThrow"
  | "getStart"
  | "getText"
>;

/** What a piece of code says, or a word of it. */
export type Text = ReturnType<Code["getText"]>;

const FUNCTIONS: ReadonlySet<SyntaxKind> = new Set<SyntaxKind>([
  SyntaxKind.ArrowFunction,
  SyntaxKind.Constructor,
  SyntaxKind.FunctionDeclaration,
  SyntaxKind.FunctionExpression,
  SyntaxKind.GetAccessor,
  SyntaxKind.MethodDeclaration,
  SyntaxKind.SetAccessor,
]);

/** Whether it's a function of any kind, which runs nothing till it's called. */
export const isFunction = (code: Pick<Code, "getKind">): boolean => FUNCTIONS.has(code.getKind());
