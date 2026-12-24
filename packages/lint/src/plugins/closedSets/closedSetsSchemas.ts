/** From bfg-mono-repo's packages/testing/game-testing/src/lint/closedSetsSchemas.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";
import { NOTE } from "./closedSetsShared.ts";

/** The closed-set rules that read zod calls (closedSetsPlugin.ts). */

/** Calls a plain `z.string()` or `z.number()` may sit inside: a brand's, or a declared count's. */
const DECLARING_CALLS = new Set<string>(["branded", "defaultBranded", "counted"]);

/** A regex that only lists words: `^(a|b|c)$`, a closed set spelled as a pattern. */
const WORD_ALTERNATION = /^\^\(?(?:\?:)?[\w-]+(?:\|[\w-]+)+\)?\$$/u;

/** zod's plain constructors, and its coerced ones: each a string or number with no set or brand. */
const PLAIN_LEAVES = new Set<string>([
  "bigint",
  "float32",
  "float64",
  "int",
  "int32",
  "number",
  "string",
  "uint32",
]);
const COERCED_LEAVES = new Set<string>(["bigint", "number", "string"]);

/** Whether `node` is `<one of names>.<property>`, its property one of `properties`. */
const isNamedMember = (
  node: ESTree.Node,
  names: ReadonlySet<string>,
  properties: ReadonlySet<string>,
): boolean =>
  node.type === "MemberExpression" &&
  !node.computed &&
  node.object.type === "Identifier" &&
  names.has(node.object.name) &&
  node.property.type === "Identifier" &&
  properties.has(node.property.name);

/** Whether `callee` makes a plain leaf, zod known by `zods`: `z.string`, `z.int`, `z.coerce.number`… */
const isPlainLeaf = (callee: ESTree.Node, zods: ReadonlySet<string>): boolean =>
  isNamedMember(callee, zods, PLAIN_LEAVES) ||
  (callee.type === "MemberExpression" &&
    !callee.computed &&
    isNamedMember(callee.object, zods, new Set<string>(["coerce"])) &&
    callee.property.type === "Identifier" &&
    COERCED_LEAVES.has(callee.property.name));

/** The methods called along `node`'s chain: `z.number().int().min(1)` gives int, min. */
const chainMethodsOf = (node: ESTree.Node): readonly string[] => {
  const member = node.parent;
  if (
    member?.type !== "MemberExpression" ||
    member.object !== node ||
    member.property.type !== "Identifier"
  ) {
    return [];
  }
  const call = member.parent;
  return call.type === "CallExpression" && call.callee === member
    ? [member.property.name, ...chainMethodsOf(call)]
    : [];
};

/** zod's integers whose own range is bounded at both ends. */
const BOUNDED_INTEGERS = new Set<string>(["int32", "uint32"]);
const INTEGERS = new Set<string>(["int"]);
const LOWER_BOUNDS = new Set<string>(["min", "gte", "gt", "positive", "nonnegative"]);
const UPPER_BOUNDS = new Set<string>(["max", "lte", "lt"]);

/**
 * Whether `leaf`, a plain leaf, is an integer bounded at both ends, which is a closed set of
 * values, as check A counts it (the user, 2026-10-31: "Yes, match check A").
 */
const isBoundedInteger = (leaf: ESTree.CallExpression, zods: ReadonlySet<string>): boolean => {
  const methods = chainMethodsOf(leaf);
  return (
    isNamedMember(leaf.callee, zods, BOUNDED_INTEGERS) ||
    ((isNamedMember(leaf.callee, zods, INTEGERS) || methods.includes("int")) &&
      methods.some((method) => LOWER_BOUNDS.has(method)) &&
      methods.some((method) => UPPER_BOUNDS.has(method)))
  );
};

/** The top of `node`'s method chain: `z.string().regex(…).min(1)` for its `z.string()`. */
const chainTopOf = (node: ESTree.Node): ESTree.Node => {
  const { parent } = node;
  const continues =
    (parent?.type === "MemberExpression" && parent.object === node) ||
    (parent?.type === "CallExpression" && parent.callee === node);
  return continues ? chainTopOf(parent) : node;
};

/**
 * Whether `leaf` is a brand's or a count's own schema: its method chain an argument of the
 * declaring call itself, not a value somewhere inside one (`defaultBranded("X", z.object({ a:
 * z.string() })).schema()`).
 */
const isDeclared = (leaf: ESTree.Node): boolean => {
  const top = chainTopOf(leaf);
  const call = top.parent;
  return (
    call?.type === "CallExpression" &&
    call.callee.type === "Identifier" &&
    DECLARING_CALLS.has(call.callee.name) &&
    call.arguments.some((argument) => argument === top)
  );
};

/** Whether `source` is zod, or one of its subpaths (`zod/mini`, `zod/v4`). */
const isZod = (source: string): boolean => source === "zod" || source.startsWith("zod/");

/** The names `node`, an import from zod, brings zod in under: `z`, an alias, a namespace. */
const zodNamesIn = (node: ESTree.ImportDeclaration): readonly string[] =>
  isZod(node.source.value)
    ? node.specifiers.flatMap((specifier) =>
        specifier.type !== "ImportSpecifier" ||
        (specifier.imported.type === "Identifier" && specifier.imported.name === "z")
          ? [specifier.local.name]
          : [],
      )
    : [];

/**
 * No plain zod string or number (`z.string()`, `z.number()`, `z.int()`, `z.coerce.number()`, zod
 * by whatever name the file imports it): a brand, an enum, a literal, `freeText` or `counted`, or
 * an integer bounded at both ends.
 */
const noPlainSchemaLeaf = defineRule({
  create: (context) => {
    const zods = new Set<string>();
    return {
      ImportDeclaration: (node) => {
        for (const name of zodNamesIn(node)) {
          zods.add(name);
        }
      },
      CallExpression: (node) => {
        if (isPlainLeaf(node.callee, zods) && !isDeclared(node) && !isBoundedInteger(node, zods)) {
          context.report({
            node,
            message: `A plain zod string or number is a closed set left open: use a brand, an enum or a literal, or say why it's plain with freeText(…) or counted(…) (${NOTE}).`,
          });
        }
      },
    };
  },
});

/** No closed set spelled as a pattern: `.regex(/^(a|b|c)$/)` is a `z.enum`. */
const noEnumAsPattern = defineRule({
  create: (context) => ({
    CallExpression: (node) => {
      const [pattern] = node.arguments;
      const isRegexCall =
        node.callee.type === "MemberExpression" &&
        node.callee.property.type === "Identifier" &&
        node.callee.property.name === "regex";
      if (
        isRegexCall &&
        pattern?.type === "Literal" &&
        pattern.value instanceof RegExp &&
        WORD_ALTERNATION.test(pattern.value.source)
      ) {
        context.report({
          node,
          message: `A pattern that only lists words is a closed set: use z.enum([...]) (${NOTE}).`,
        });
      }
    },
  }),
});

/**
 * No zod `.brand()` outside ids: it brands the type only, so at run time the schema is a plain
 * string or number that no schema reader (the closed-set walk) can tell from a loose one.
 * `defaultBranded` is the usual way to make a brand, and `branded` the same call with its
 * registry named: each records the name for readers too, and keeps brand names one namespace.
 * ids implements them on `.brand()`, so this rule is for every area but ids.
 */
const noBareBrand = defineRule({
  create: (context) => ({
    CallExpression: (node) => {
      const { callee } = node;
      if (
        callee.type === "MemberExpression" &&
        !callee.computed &&
        callee.property.type === "Identifier" &&
        callee.property.name === "brand"
      ) {
        context.report({
          node,
          message: `zod's .brand() brands the type only, so readers see a plain value: make the brand with brands' defaultBranded("Name", schema).schema() (${NOTE}).`,
        });
      }
    },
  }),
});

export { noPlainSchemaLeaf, noEnumAsPattern, noBareBrand };
