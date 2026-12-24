/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsShared.ts at 7ce6e0de0. */
import type { ESTree } from "@oxlint/plugins";

/** What the closed-set lint rules share (closedSetsPlugin.ts). */

const NOTE = "docs/design-notes/closed-set-checks.md";

/** Where a rule reports. */
interface Reporter {
  readonly report: (descriptor: { readonly node: ESTree.Node; readonly message: string }) => void;
}

/** Whether `node` is `<object>.<one of names>`, by plain names. */
const isMember = (node: ESTree.Node, object: string, names: readonly string[]): boolean =>
  node.type === "MemberExpression" &&
  !node.computed &&
  node.object.type === "Identifier" &&
  node.object.name === object &&
  node.property.type === "Identifier" &&
  names.includes(node.property.name);

/** Whether `element` is a string literal. */
const isString = (element: ESTree.Node | null): boolean =>
  element?.type === "Literal" && typeof element.value === "string";

export type { Reporter };
export { NOTE, isMember, isString };
