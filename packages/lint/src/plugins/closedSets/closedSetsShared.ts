/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsShared.ts at 7ce6e0de0. */
import type { ESTree } from "@oxlint/plugins";
import { textAt } from "#src/plugins/syntax.ts";
import type { Name } from "#src/plugins/syntax.ts";

/** What the closed-set lint rules share (closedSetsPlugin.ts). */

/** Whether `node` is `<object>.<one of names>`, by plain names. */
const isMember = (node: ESTree.Node, object: Name, names: readonly Name[]): boolean =>
  node.type === "MemberExpression" &&
  !node.computed &&
  node.object.type === "Identifier" &&
  node.object.name === object &&
  node.property.type === "Identifier" &&
  names.includes(node.property.name);

/** Whether `element` is a string literal. */
const isString = (element: ESTree.Node | null): boolean => textAt(element) !== undefined;

export { isMember, isString };
