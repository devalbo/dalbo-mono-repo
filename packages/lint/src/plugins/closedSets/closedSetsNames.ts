/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsNames.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import type { Kind, Name, Reporter, SourceText } from "#src/plugins/syntax.ts";
import { tierOfName } from "./closedNames.ts";

/** The closed-set rules that read a field's name and its type (closedSetsPlugin.ts). */

/** What a bare `string` under a closed or a prose name should be, said for the name's tier. */
const BARE_STRING_WORDS = {
  closed: (name: Name): SourceText =>
    `\`${name}\` names a closed set: type it as its union, enum or brand, never a bare string.`,
  prose: (name: Name): SourceText =>
    `\`${name}\` is prose: type it FreeText (what freeText(…) parses into), never a bare string.`,
};

/** Generic types whose one argument is what they hold: a list of it. */
const LIST_TYPES = new Set<Name>(["Array", "ReadonlyArray"]);

/**
 * The kinds of type `type` comes to once unwrapped: each member of a union, and what a list holds
 * (`T[]`, `readonly T[]`, `Array<T>`, `ReadonlyArray<T>`), so `string | null` and `string[]` read
 * as `string`.
 */
const leafTypesOf = (type: ESTree.TSType): readonly Kind[] => {
  if (type.type === "TSUnionType") {
    return type.types.flatMap((member) => leafTypesOf(member));
  }
  if (type.type === "TSArrayType") {
    return leafTypesOf(type.elementType);
  }
  if (type.type === "TSTypeOperator") {
    return leafTypesOf(type.typeAnnotation);
  }
  const held = type.type === "TSTypeReference" ? listHeld(type) : undefined;
  return held === undefined ? [type.type] : leafTypesOf(held);
};

/** What a list type reference holds (`Array<T>`, `ReadonlyArray<T>`); none for any other reference. */
const listHeld = (type: ESTree.TSTypeReference): ESTree.TSType | undefined => {
  const isList = type.typeName.type === "Identifier" && LIST_TYPES.has(type.typeName.name);
  return isList ? type.typeArguments?.params[0] : undefined;
};

/** Whether `annotation` comes to a bare `keyword` anywhere, once unwrapped. */
const comesToBare = (
  annotation: ESTree.TSTypeAnnotation | null | undefined,
  keyword: "TSStringKeyword" | "TSNumberKeyword",
): boolean =>
  annotation !== null &&
  annotation !== undefined &&
  leafTypesOf(annotation.typeAnnotation).includes(keyword);

/** A parameter or property: its node, the name it's declared under, and its type annotation. */
type DeclaredName = {
  readonly node: ESTree.Node;
  readonly name: Name;
  readonly type: ESTree.TSTypeAnnotation | null | undefined;
};

/**
 * Reports `node`, a parameter or property named `name` and typed `type`, if it's a bare string its
 * name rules out.
 */
const checkName = (
  context: Reporter,
  { node, name, type }: DeclaredName,
  componentProp: boolean,
): void => {
  const tier = tierOfName(name);
  const held = tier === "closed" || (tier === "prose" && !componentProp);
  if (comesToBare(type, "TSStringKeyword") && held) {
    context.report({ node, message: BARE_STRING_WORDS[tier](name) });
  }
};

/**
 * Reports `node`, named `name` and typed `type`, if it's a place, version or seq left a bare
 * number.
 */
const checkNumericName = (context: Reporter, { node, name, type }: DeclaredName): void => {
  if (comesToBare(type, "TSNumberKeyword") && tierOfName(name) === "numeric") {
    context.report({
      node,
      message: `\`${name}\` is a place, version or seq: give it a brand (or counted, if it's a plain count under another name), never a bare number.`,
    });
  }
};

/** No parameter or property named for a place, version or seq and typed a bare `number`. */
const noBareNumericName = defineRule({
  create: (context) => ({
    TSPropertySignature: (node) => {
      if (node.key.type === "Identifier") {
        checkNumericName(context, { node, name: node.key.name, type: node.typeAnnotation });
      }
    },
    Identifier: (node) => {
      checkNumericName(context, { node, name: node.name, type: node.typeAnnotation });
    },
  }),
});

/** Whether `name` is a component's, by React's convention: it starts with a capital. */
const isComponentName = (name: Name | undefined): boolean => /^[A-Z]/u.test(name ?? "");

/** A function's name: its own, or its variable's for an arrow. */
const nameOfFunction = (fn: ESTree.Function | ESTree.ArrowFunctionExpression): Name | undefined => {
  if (fn.type !== "ArrowFunctionExpression") {
    return fn.id?.name;
  }
  return fn.parent.type === "VariableDeclarator" && fn.parent.id.type === "Identifier"
    ? fn.parent.id.name
    : undefined;
};

/** The name of the function `node` is the first parameter of, if it's one. */
const functionNameOfParam = (node: ESTree.Node): Name | undefined => {
  const fn = node.parent;
  if (
    (fn?.type !== "FunctionDeclaration" && fn?.type !== "ArrowFunctionExpression") ||
    fn.params[0] !== node
  ) {
    return undefined;
  }
  return nameOfFunction(fn);
};

/**
 * Whether `node`, a property signature, is one of a component's props: a member of an interface or
 * type named `…Props`, or of the type of a capitalised function's first parameter. The prose tier
 * covers data and schemas, not the words a developer writes into a component's props (the user,
 * 2026-10-31: "Rule skips component props"); a closed set's name there is still held, since props'
 * strings and numbers should still be branded.
 */
const isComponentProp = (node: ESTree.TSPropertySignature): boolean => {
  const owner = node.parent.parent;
  if (owner?.type === "TSInterfaceDeclaration" || owner?.type === "TSTypeAliasDeclaration") {
    return owner.id.name.endsWith("Props");
  }
  return owner?.type === "TSTypeAnnotation" && isComponentName(functionNameOfParam(owner.parent));
};

/** No parameter or property named for a closed set and typed a bare `string`. */
const noBareClosedName = defineRule({
  create: (context) => {
    const inComponentFile = context.filename.endsWith(".tsx");
    return {
      TSPropertySignature: (node) => {
        if (node.key.type === "Identifier") {
          const componentProp = inComponentFile && isComponentProp(node);
          checkName(
            context,
            { node, name: node.key.name, type: node.typeAnnotation },
            componentProp,
          );
        }
      },
      Identifier: (node) => {
        checkName(context, { node, name: node.name, type: node.typeAnnotation }, false);
      },
    };
  },
});

export { noBareNumericName, noBareClosedName };
