/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/typeSmells.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import type { Kind } from "#src/plugins/syntax.ts";

/**
 * code-smells' rules on types (roadmap slice-221): what a type leaves open (`unknown`, `any`,
 * `Record<string, unknown>`, `object`, an object type written in place on a parameter) and what overrides the compiler (a cast, `satisfies`, a non-null `!`). Each
 * reports every site, honest or not, for the count (the user, 2026-11-17: "Just counted"). A plain `string` or
 * `number` is `naked-types`' (packages/limits, slice-038b).
 */

/** Whether `node` is `Record<string, unknown>`. */
const isLooseRecord = (node: ESTree.TSTypeReference): boolean => {
  const [key, value] = node.typeArguments?.params ?? [];
  return (
    node.typeName.type === "Identifier" &&
    node.typeName.name === "Record" &&
    key?.type === "TSStringKeyword" &&
    value?.type === "TSUnknownKeyword"
  );
};

/** Whether `node`, an `unknown`, is the value of a `Record<string, unknown>`, counted as loose. */
const isRecordValue = (node: ESTree.Node): boolean =>
  node.parent?.parent?.type === "TSTypeReference" && isLooseRecord(node.parent.parent);

/** Whether `node` calls `z.unknown()`. */
const callsUnknown = (node: ESTree.CallExpression): boolean =>
  node.callee.type === "MemberExpression" &&
  node.callee.object.type === "Identifier" &&
  node.callee.object.name === "z" &&
  node.callee.property.type === "Identifier" &&
  node.callee.property.name === "unknown";

/** `unknown` in a type, or `z.unknown()`; a `Record<string, unknown>`'s is loose-shape's. */
const unknownRule = defineRule({
  create: (context) => ({
    TSUnknownKeyword: (node) => {
      if (!isRecordValue(node)) {
        context.report({ node, message: "unknown in a type" });
      }
    },
    CallExpression: (node) => {
      if (callsUnknown(node)) {
        context.report({ node, message: "z.unknown()" });
      }
    },
  }),
});

const anyRule = defineRule({
  create: (context) => ({
    TSAnyKeyword: (node) => {
      context.report({ node, message: "any" });
    },
  }),
});

const satisfiesRule = defineRule({
  create: (context) => ({
    TSSatisfiesExpression: (node) => {
      context.report({ node, message: "satisfies" });
    },
  }),
});

/** Whether `type`, what a value is asserted to be, is `const`. */
const isConst = (type: ESTree.TSType): boolean =>
  type.type === "TSTypeReference" &&
  type.typeName.type === "Identifier" &&
  type.typeName.name === "const";

/** A cast, `x as T` or `<T>x`, but `as const`, which as-const counts. */
const castRule = defineRule({
  create: (context) => ({
    TSAsExpression: (node) => {
      if (!isConst(node.typeAnnotation)) {
        context.report({ node, message: "a cast" });
      }
    },
    TSTypeAssertion: (node) => {
      if (!isConst(node.typeAnnotation)) {
        context.report({ node, message: "a cast" });
      }
    },
  }),
});

const asConstRule = defineRule({
  create: (context) => ({
    TSAsExpression: (node) => {
      if (isConst(node.typeAnnotation)) {
        context.report({ node, message: "as const" });
      }
    },
    TSTypeAssertion: (node) => {
      if (isConst(node.typeAnnotation)) {
        context.report({ node, message: "as const" });
      }
    },
  }),
});

const nonNullRule = defineRule({
  create: (context) => ({
    TSNonNullExpression: (node) => {
      context.report({ node, message: "a non-null !" });
    },
  }),
});

/** `Record<string, unknown>`, or `object` as a type. */
const looseShapeRule = defineRule({
  create: (context) => ({
    TSTypeReference: (node) => {
      if (isLooseRecord(node)) {
        context.report({ node, message: "Record<string, unknown>" });
      }
    },
    TSObjectKeyword: (node) => {
      context.report({ node, message: "object as a type" });
    },
  }),
});

/** The types a plain type sits inside while still being what's annotated: `string | undefined`. */
const WRAPPING: ReadonlySet<Kind> = new Set<Kind>([
  "TSUnionType",
  "TSIntersectionType",
  "TSArrayType",
  "TSTypeOperator",
  "TSParenthesizedType",
]);

/** The node `node`'s type is part of, past every node of `WRAPPING` around it. */
const annotatedBy = ({ parent }: ESTree.Node): ESTree.Node | null =>
  parent !== null && WRAPPING.has(parent.type) ? annotatedBy(parent) : parent;

/** What a parameter is, past a default given it (`{ a }: { … } = {}`). */
const parameterOf = (node: ESTree.Node): ESTree.Node =>
  node.parent?.type === "AssignmentPattern" ? node.parent : node;

/** Each node with parameters: the compiler asks for a line here for each there is. */
type WithParams = Extract<ESTree.Node, { readonly params: readonly ESTree.Node[] }>;
const HAS_PARAMS: Readonly<Record<WithParams["type"], true>> = {
  FunctionDeclaration: true,
  FunctionExpression: true,
  ArrowFunctionExpression: true,
  TSDeclareFunction: true,
  TSEmptyBodyFunctionExpression: true,
  TSCallSignatureDeclaration: true,
  TSMethodSignature: true,
  TSConstructSignatureDeclaration: true,
  TSFunctionType: true,
  TSConstructorType: true,
  TSTypeParameterInstantiation: true,
  TSTypeParameterDeclaration: true,
};
const hasParams = (node: ESTree.Node): node is WithParams => Object.hasOwn(HAS_PARAMS, node.type);

/** Whether `node`, something annotated, is a parameter of the function it's in. */
const isParameter = (node: ESTree.Node): boolean => {
  const parameter = parameterOf(node);
  const owner = parameter.parent;
  return owner !== null && hasParams(owner) && owner.params.some((each) => each === parameter);
};

/** An object type written in place on a parameter, `(options: { … })`, rather than a named one. */
const untypedArgumentRule = defineRule({
  create: (context) => ({
    TSTypeLiteral: (node) => {
      const annotation = annotatedBy(node);
      const annotated = annotation?.type === "TSTypeAnnotation" ? annotation.parent : null;
      if (annotated !== null && isParameter(annotated)) {
        context.report({ node, message: "an object type written in place on a parameter" });
      }
    },
  }),
});

export {
  anyRule,
  asConstRule,
  castRule,
  looseShapeRule,
  nonNullRule,
  satisfiesRule,
  unknownRule,
  untypedArgumentRule,
};
