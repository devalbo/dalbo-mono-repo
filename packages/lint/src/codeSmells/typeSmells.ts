/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/typeSmells.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import { z } from "zod";

/**
 * code-smells' rules on types (roadmap slice-221): what a type leaves open (`unknown`, `any`,
 * `Record<string, unknown>`, `object`, a plain `string` or `number`, an object type written in
 * place on a parameter) and what overrides the compiler (a cast, `satisfies`, a non-null `!`). Each
 * reports every site, honest or not, for the count (the user, 2026-11-17: "Just counted").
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

/** Whether `node` calls `z.<name>()`. */
const callsZod = (node: ESTree.CallExpression, name: string): boolean =>
  node.callee.type === "MemberExpression" &&
  node.callee.object.type === "Identifier" &&
  node.callee.object.name === "z" &&
  node.callee.property.type === "Identifier" &&
  node.callee.property.name === name;

/** `unknown` in a type, or `z.unknown()`; a `Record<string, unknown>`'s is loose-shape's. */
const unknownRule = defineRule({
  create: (context) => ({
    TSUnknownKeyword: (node) => {
      if (!isRecordValue(node)) {
        context.report({ node, message: "unknown in a type" });
      }
    },
    CallExpression: (node) => {
      if (callsZod(node, "unknown")) {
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
const WRAPPING: ReadonlySet<string> = new Set<string>([
  "TSUnionType",
  "TSIntersectionType",
  "TSArrayType",
  "TSTypeOperator",
  "TSParenthesizedType",
]);

/**
 * What raw-type looks through as well: a type argument, and the type it's an argument of, so the
 * `string` in `Promise<readonly string[]>` is the annotation's (the user, 2026-11-24: "Accept; c7
 * fixes the rule (Recommended)").
 */
const RAW_WRAPPING: ReadonlySet<string> = new Set<string>([
  ...WRAPPING,
  "TSTypeParameterInstantiation",
  "TSTypeReference",
]);

/** The node `node`'s type is part of, past every node of `through` around it. */
const annotatedBy = (node: ESTree.Node, through: ReadonlySet<string>): ESTree.Node | null => {
  let at = node.parent;
  while (at !== null && through.has(at.type)) {
    at = at.parent;
  }
  return at;
};

/** The constructors whose return type is a plain `string` or `number`. */
const plainReturnSchema = z.enum(["String", "Number"]);

/**
 * Whether `node` is `ReturnType<typeof String>` or `ReturnType<typeof Number>`: a plain string or
 * number by another name (slice-255d's review, clanker-1, 2026-11-25: "teach code-smells' raw-type
 * rule to count ReturnType<typeof String>, ReturnType<typeof Number> and the like").
 */
const isPlainByName = (node: ESTree.TSTypeReference): boolean => {
  const [argument] = node.typeArguments?.params ?? [];
  return (
    node.typeName.type === "Identifier" &&
    node.typeName.name === "ReturnType" &&
    argument?.type === "TSTypeQuery" &&
    argument.exprName.type === "Identifier" &&
    plainReturnSchema.safeParse(argument.exprName.name).success
  );
};

/**
 * A plain `string` or `number` typing a variable, parameter, field or return, where a brand would
 * say what it holds, as itself or inside a type argument (`Promise<string>`, `Map<number, …>`,
 * `Record<string, …>`), or by another name (`ReturnType<typeof String>`). A type alias's own
 * (`type Name = string`) and a call's type argument (`new Map<string, number>()`) aren't counted.
 */
const rawTypeRule = defineRule({
  create: (context) => {
    const check = (node: ESTree.Node): void => {
      if (annotatedBy(node, RAW_WRAPPING)?.type === "TSTypeAnnotation") {
        context.report({ node, message: "a plain string or number" });
      }
    };
    return {
      TSStringKeyword: check,
      TSNumberKeyword: check,
      TSTypeReference: (node) => {
        if (isPlainByName(node)) {
          check(node);
        }
      },
    };
  },
});

/** What a parameter is, past a default given it (`{ a }: { … } = {}`). */
const parameterOf = (node: ESTree.Node): ESTree.Node =>
  node.parent?.type === "AssignmentPattern" ? node.parent : node;

/** Whether `node`, something annotated, is a parameter of the function it's in. */
const isParameter = (node: ESTree.Node): boolean => {
  const parameter = parameterOf(node);
  const owner = parameter.parent;
  return owner !== null && "params" in owner && owner.params.some((each) => each === parameter);
};

/** An object type written in place on a parameter, `(options: { … })`, rather than a named one. */
const untypedArgumentRule = defineRule({
  create: (context) => ({
    TSTypeLiteral: (node) => {
      const annotation = annotatedBy(node, WRAPPING);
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
  rawTypeRule,
  satisfiesRule,
  unknownRule,
  untypedArgumentRule,
};
