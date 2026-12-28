/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsSyntax.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import { isMember, isString } from "./closedSetsShared.ts";

/**
 * The closed-set rules that read other syntax: collections, tags, type parameters
 * (closedSetsPlugin.ts).
 */

/** Whether `element` is a `[key, value]` pair whose key is a string literal. */
const isStringKeyed = (element: ESTree.Node | null): boolean =>
  element?.type === "ArrayExpression" && isString(element.elements[0] ?? null);

/** Whether `list`, what a collection of `kind` is made of, is a list of string literals, or of pairs keyed by them. */
const isOfStrings = (kind: "Set" | "Map", list: ESTree.Argument | undefined): boolean =>
  list?.type === "ArrayExpression" &&
  list.elements.length > 0 &&
  list.elements.every((element) => (kind === "Set" ? isString(element) : isStringKeyed(element)));

/** No `new Set([...])` or `new Map([...])` of string literals left to infer `string`. */
const noUntypedLiteralCollection = defineRule({
  create: (context) => ({
    NewExpression: (node) => {
      const kind = node.callee.type === "Identifier" ? node.callee.name : "";
      if (
        (kind === "Set" || kind === "Map") &&
        isOfStrings(kind, node.arguments[0]) &&
        !node.typeArguments
      ) {
        context.report({
          node,
          message: `A ${kind} of string literals with no type argument is a Set of \`string\`: give it the set's type (new ${kind}<…>(…)).`,
        });
      }
    },
  }),
});

/** Whether `node` is `Reflect.get(…, "<key>")`. */
const isReflectGet = (node: ESTree.Node): boolean =>
  node.type === "CallExpression" &&
  isMember(node.callee, "Reflect", ["get"]) &&
  isString(node.arguments[1] ?? null);

/** No reading a tag around its type: `Reflect.get(x, "kind") === "…"`. */
const noTagByReflection = defineRule({
  create: (context) => ({
    BinaryExpression: (node) => {
      const compares = ["===", "!==", "==", "!="].includes(node.operator);
      const sides = [node.left, node.right];
      if (
        compares &&
        sides.some((side) => isReflectGet(side)) &&
        sides.some((side) => isString(side))
      ) {
        context.report({
          node,
          message: `Reading a tag by Reflect.get compares a string around the type: parse the value with its schema and read the tag it gives.`,
        });
      }
    },
  }),
});

/** No type parameter defaulted to `string` (`<T extends string = string>`), which widens every use. */
const noStringDefault = defineRule({
  create: (context) => ({
    TSTypeParameter: (node) => {
      if (node.default?.type === "TSStringKeyword") {
        context.report({
          node,
          message: `A type parameter defaulted to string widens every use that doesn't name the set: drop the default, so each use names it.`,
        });
      }
    },
  }),
});

export { noUntypedLiteralCollection, noTagByReflection, noStringDefault };
