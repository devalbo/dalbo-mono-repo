/** From bfg-mono-repo's tooling/scripts/src/lint/immutablePlugin.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import type { Name } from "#src/plugins/syntax.ts";

/**
 * A schema's value is read readonly all the way down: `Inferred<typeof schema>` (brands), never
 * zod's own `z.infer` or `z.output`, whose fields are mutable at every depth (the user, 2026-11-17:
 * "i'd be worried that schemas might get linked and not be the deepest at some point", over zod's
 * `.readonly()`). A schema's own type (`z.ZodType<z.output<S>>`) describes the schema, not a value
 * read from it, so it may name its output; so may a helper over any schema (`z.output<S>`, `S` its
 * type parameter), whose output the compiler can't prove is its readonly reading.
 */
const INFERRED_MESSAGE =
  "A schema's value is readonly all the way down: Inferred<typeof schema> (dalbo-brands), not z.infer or z.output.";

/** zod's names for a schema's value type. */
const VALUE_TYPES: ReadonlySet<Name> = new Set<Name>(["infer", "output"]);

/** Whether `name` is `z.<member>` with `member` one of `members`, or any `z.Zod…` when none. */
const isZodName = (name: ESTree.TSTypeName, members?: ReadonlySet<Name>): boolean =>
  name.type === "TSQualifiedName" &&
  name.left.type === "Identifier" &&
  name.left.name === "z" &&
  (members === undefined ? name.right.name.startsWith("Zod") : members.has(name.right.name));

/** Whether `node` sits inside a zod schema's own type, `z.ZodType<…>` or another `z.Zod…`. */
const isInSchemaType = ({ parent }: ESTree.Node): boolean =>
  parent !== null &&
  ((parent.type === "TSTypeReference" && isZodName(parent.typeName)) || isInSchemaType(parent));

/** Each node that may declare type parameters: the compiler asks for a line here for each there is. */
type WithTypeParameters<Each = ESTree.Node> = Each extends ESTree.Node
  ? "typeParameters" extends keyof Each
    ? Each
    : never
  : never;
const HAS_TYPE_PARAMETERS: Readonly<Record<WithTypeParameters["type"], true>> = {
  FunctionDeclaration: true,
  FunctionExpression: true,
  ArrowFunctionExpression: true,
  TSDeclareFunction: true,
  TSEmptyBodyFunctionExpression: true,
  ClassDeclaration: true,
  ClassExpression: true,
  TSTypeAliasDeclaration: true,
  TSInterfaceDeclaration: true,
  TSCallSignatureDeclaration: true,
  TSMethodSignature: true,
  TSConstructSignatureDeclaration: true,
  TSFunctionType: true,
  TSConstructorType: true,
};
const hasTypeParameters = (node: ESTree.Node): node is WithTypeParameters =>
  Object.hasOwn(HAS_TYPE_PARAMETERS, node.type);

/** Whether `node` itself declares a type parameter named `name`. */
const declaresTypeParameter = (node: ESTree.Node, name: Name): boolean => {
  const declared = hasTypeParameters(node) ? (node.typeParameters?.params ?? []) : [];
  return declared.some((each) => each.name.name === name);
};

/** Whether a declaration around `node` has a type parameter named `name`. */
const isTypeParameterAround = ({ parent }: ESTree.Node, name: Name): boolean =>
  parent !== null && (declaresTypeParameter(parent, name) || isTypeParameterAround(parent, name));

/**
 * Whether `node`'s schema is a type parameter (`z.output<S>` in a helper over any schema): the
 * compiler can't prove a generic schema's output is its readonly reading, so a helper names its
 * output as zod does, and each caller reads it through `Inferred`.
 */
const isOfTypeParameter = (node: ESTree.TSTypeReference): boolean => {
  const [schema] = node.typeArguments?.params ?? [];
  return (
    schema?.type === "TSTypeReference" &&
    schema.typeName.type === "Identifier" &&
    isTypeParameterAround(node, schema.typeName.name)
  );
};

const inferredReadonly = defineRule({
  create: (context) => ({
    TSTypeReference: (node) => {
      if (
        isZodName(node.typeName, VALUE_TYPES) &&
        !isInSchemaType(node) &&
        !isOfTypeParameter(node)
      ) {
        context.report({ node, message: INFERRED_MESSAGE });
      }
    },
  }),
});

export { inferredReadonly };
