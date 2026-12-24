import type { Context, ESTree } from "@oxlint/plugins";

/** What dalbo's lint plugins call the parts of a syntax tree they read: each type is the tree's own (slice-023d). */

/** A node's kind, its `type`. */
export type Kind = ESTree.Node["type"];

/** A function's kinds, however it's written: where what's inside belongs to it. */
export const FUNCTIONS: ReadonlySet<Kind> = new Set<Kind>([
  "FunctionDeclaration",
  "FunctionExpression",
  "ArrowFunctionExpression",
]);

/** An identifier's name, as the source spells it. */
export type Name = ESTree.IdentifierName["name"];

/** What a string or a comment in the source says. */
export type SourceText = ESTree.StringLiteral["value"];

/** Where a rule reports what it finds. */
export type Reporter = Readonly<Pick<Context, "report">>;

/** The name or the text of `node`, an identifier or a string; undefined for any other. */
export const wordAt = (node: ESTree.Node | null | undefined): Name | undefined => {
  if (node?.type === "Identifier") {
    return node.name;
  }
  return textAt(node);
};

/** The text of `node`, a string; undefined for any other node. */
export const textAt = (node: ESTree.Node | null | undefined): SourceText | undefined =>
  node?.type === "Literal" && typeof node.value === "string" ? node.value : undefined;
