/** From bfg-mono-repo's tooling/scripts/src/lint/namedShapesPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * A function's written return type names its shape (NAMED_SHAPES.md): no object type literal in
 * place, alone or inside a union, Promise, or other wrapper. The enclosing function's parameters
 * are left out — inline props are everywhere in React components. A returned function type is
 * walked (its return and its parameters), so an object literal there is refused too. Interface
 * method, call, and construct signatures, and type predicates (`x is {…}`), are walked the same
 * way.
 *
 * Each walked kind is narrowed by its `type` discriminant (no string-keyed walker table). A single
 * switch over every ESTree.TSType kind trips complexity, and a `never` default is refused by
 * `switch-exhaustiveness-check`, so structure and advanced kinds are each an if-chain on the
 * narrowed subset.
 */

const MESSAGE =
  "Name the return shape (docs/principles/architecture/NAMED_SHAPES.md): an object type literal in a function's return type is refused.";

const shapesIn = (type: ESTree.TSType | null | undefined): readonly ESTree.Node[] =>
  type === null || type === undefined ? [] : unnamedReturnShapes(type);

const shapesAcross = (types: readonly ESTree.TSType[]): readonly ESTree.Node[] =>
  types.flatMap((type) => unnamedReturnShapes(type));

const shapesInTupleElement = (element: ESTree.TSTupleElement): readonly ESTree.Node[] => {
  if (element.type === "TSOptionalType" || element.type === "TSRestType") {
    return unnamedReturnShapes(element.typeAnnotation);
  }
  return unnamedReturnShapes(element);
};

const typeFromAnnotation = (
  wrapped: ESTree.TSTypeAnnotation | null | undefined,
): ESTree.TSType | undefined =>
  wrapped === null || wrapped === undefined ? undefined : wrapped.typeAnnotation;

/**
 * Params that appear on TSFunctionType / TSConstructorType (not class parameter properties).
 */
type FunctionTypeParam = Exclude<ESTree.ParamPattern, ESTree.TSParameterProperty>;

/** The type a function-type parameter names, when written. */
const paramAnnotation = (param: FunctionTypeParam): ESTree.TSType | undefined => {
  if (param.type === "AssignmentPattern") {
    return typeFromAnnotation(param.left.typeAnnotation);
  }
  return typeFromAnnotation(param.typeAnnotation);
};

const shapesInParams = (params: readonly ESTree.ParamPattern[]): readonly ESTree.Node[] => {
  const functionParams: FunctionTypeParam[] = params.filter(
    (param): param is FunctionTypeParam => param.type !== "TSParameterProperty",
  );
  return functionParams.flatMap((param) => shapesIn(paramAnnotation(param)));
};

const shapesFromCallable = (
  type: ESTree.TSFunctionType | ESTree.TSConstructorType,
): readonly ESTree.Node[] => [
  ...shapesIn(type.returnType.typeAnnotation),
  ...shapesInParams(type.params),
];

type StructureKind =
  | "TSTypeLiteral"
  | "TSUnionType"
  | "TSIntersectionType"
  | "TSParenthesizedType"
  | "TSTypeOperator"
  | "TSArrayType"
  | "TSTupleType"
  | "TSNamedTupleMember";

type AdvancedKind =
  | "TSTypeReference"
  | "TSImportType"
  | "TSConditionalType"
  | "TSMappedType"
  | "TSIndexedAccessType"
  | "TSFunctionType"
  | "TSConstructorType"
  | "TSTypePredicate";

type StructureType = Extract<ESTree.TSType, { readonly type: StructureKind }>;
type AdvancedType = Extract<ESTree.TSType, { readonly type: AdvancedKind }>;
type ElementsType = Extract<
  ESTree.TSType,
  { readonly type: "TSArrayType" | "TSTupleType" | "TSNamedTupleMember" }
>;
type OperandsType = Extract<
  ESTree.TSType,
  {
    readonly type:
      | "TSIndexedAccessType"
      | "TSTypePredicate"
      | "TSFunctionType"
      | "TSConstructorType";
  }
>;

const isStructure = (type: ESTree.TSType): type is StructureType =>
  type.type === "TSTypeLiteral" ||
  type.type === "TSUnionType" ||
  type.type === "TSIntersectionType" ||
  type.type === "TSParenthesizedType" ||
  type.type === "TSTypeOperator" ||
  type.type === "TSArrayType" ||
  type.type === "TSTupleType" ||
  type.type === "TSNamedTupleMember";

const isAdvanced = (type: ESTree.TSType): type is AdvancedType =>
  type.type === "TSTypeReference" ||
  type.type === "TSImportType" ||
  type.type === "TSConditionalType" ||
  type.type === "TSMappedType" ||
  type.type === "TSIndexedAccessType" ||
  type.type === "TSFunctionType" ||
  type.type === "TSConstructorType" ||
  type.type === "TSTypePredicate";

/** Object-literal shapes under structural type nodes; each arm narrows by `type`. */
const shapesFromStructure = (type: StructureType): readonly ESTree.Node[] => {
  if (type.type === "TSTypeLiteral") {
    return [type];
  }
  if (type.type === "TSUnionType" || type.type === "TSIntersectionType") {
    return shapesAcross(type.types);
  }
  if (type.type === "TSParenthesizedType" || type.type === "TSTypeOperator") {
    return shapesIn(type.typeAnnotation);
  }
  return shapesFromElements(type);
};

/** Object-literal shapes under array and tuple types; each arm narrows by `type`. */
const shapesFromElements = (type: ElementsType): readonly ESTree.Node[] => {
  if (type.type === "TSArrayType") {
    return shapesIn(type.elementType);
  }
  if (type.type === "TSTupleType") {
    return type.elementTypes.flatMap((element) => shapesInTupleElement(element));
  }
  return shapesInTupleElement(type.elementType);
};

/**
 * Object-literal shapes under references, callables, mapped/conditional/indexed types, and
 * predicates; each arm narrows by `type`.
 */
const shapesFromAdvanced = (type: AdvancedType): readonly ESTree.Node[] => {
  if (type.type === "TSTypeReference" || type.type === "TSImportType") {
    const args = type.typeArguments;
    return args === null ? [] : shapesAcross(args.params);
  }
  if (type.type === "TSConditionalType") {
    return shapesAcross([type.checkType, type.extendsType, type.trueType, type.falseType]);
  }
  if (type.type === "TSMappedType") {
    return [...shapesIn(type.typeAnnotation), ...shapesIn(type.nameType)];
  }
  return shapesFromTypeOperands(type);
};

/** Object-literal shapes under indexed types, predicates and callables; each arm narrows by `type`. */
const shapesFromTypeOperands = (type: OperandsType): readonly ESTree.Node[] => {
  if (type.type === "TSIndexedAccessType") {
    return [...shapesIn(type.objectType), ...shapesIn(type.indexType)];
  }
  if (type.type === "TSTypePredicate") {
    return shapesIn(typeFromAnnotation(type.typeAnnotation));
  }
  return shapesFromCallable(type);
};

/** Every object type literal reachable from a return type, nested under unions and wrappers. */
const unnamedReturnShapes = (type: ESTree.TSType): readonly ESTree.Node[] => {
  if (isStructure(type)) {
    return shapesFromStructure(type);
  }
  if (isAdvanced(type)) {
    return shapesFromAdvanced(type);
  }
  return [];
};

type LintContext = {
  readonly report: (finding: { readonly node: ESTree.Node; readonly message: string }) => void;
};

const reportReturn = (
  context: LintContext,
  returnType: ESTree.TSTypeAnnotation | null | undefined,
): void => {
  if (returnType === null || returnType === undefined) {
    return;
  }
  for (const shape of unnamedReturnShapes(returnType.typeAnnotation)) {
    context.report({ node: shape, message: MESSAGE });
  }
};

const noUnnamedReturnShape = defineRule({
  create: (context) => ({
    FunctionDeclaration: (node) => {
      reportReturn(context, node.returnType);
    },
    FunctionExpression: (node) => {
      reportReturn(context, node.returnType);
    },
    TSDeclareFunction: (node) => {
      reportReturn(context, node.returnType);
    },
    TSEmptyBodyFunctionExpression: (node) => {
      reportReturn(context, node.returnType);
    },
    ArrowFunctionExpression: (node) => {
      reportReturn(context, node.returnType);
    },
    TSMethodSignature: (node) => {
      reportReturn(context, node.returnType);
    },
    TSCallSignatureDeclaration: (node) => {
      reportReturn(context, node.returnType);
    },
    TSConstructSignatureDeclaration: (node) => {
      reportReturn(context, node.returnType);
    },
  }),
});

export { noUnnamedReturnShape };
export default definePlugin({
  meta: { name: "named-shapes" },
  rules: { "no-unnamed-return-shape": noUnnamedReturnShape },
});
