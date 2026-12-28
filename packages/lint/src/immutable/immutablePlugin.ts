/** From bfg-mono-repo's tooling/scripts/src/lint/immutablePlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { Context, Diagnostic, ESTree, Visitor } from "@oxlint/plugins";
import type { Kind } from "#src/plugins/syntax.ts";
import { inferredReadonly } from "./inferredReadonly.ts";

/**
 * Data is copied, never written onto in place (bfg's user, 2026-11-07,
 * slice-138: "include them as part of 138"). `Object.assign(target, …)` writes onto `target`, so
 * it's refused unless `target` is a value made right there (an object or array literal, a `new …`,
 * a function or class expression), which nothing else holds, or `globalThis`, whose globals a page
 * or test sets on purpose (the user, 2026-11-07: "Allow globalThis as a target"). oxc's
 * `no-map-spread` suggested exactly that write in place of a copy, and turned `{ ...entry, n }`
 * into `Object.assign(entry, { n })` on log entries a test still held.
 */

/** What a rule says of a site, as oxlint takes it. */
type Message = NonNullable<Diagnostic["message"]>;

const MESSAGE =
  "Object.assign writes onto its first argument: copy with a spread ({ ...value, … }), or assign onto a value made right there.";

/** Values made right there, which nothing else holds yet. */
const FRESH: ReadonlySet<Kind> = new Set<Kind>([
  "ObjectExpression",
  "ArrayExpression",
  "NewExpression",
  "ArrowFunctionExpression",
  "FunctionExpression",
  "ClassExpression",
]);

/** Whether writing onto `target` can't change a value something else holds by accident. */
const isOwnTarget = (target: ESTree.Argument): boolean =>
  FRESH.has(target.type) || (target.type === "Identifier" && target.name === "globalThis");

const isObjectAssign = (callee: ESTree.Expression): boolean =>
  callee.type === "MemberExpression" &&
  !callee.computed &&
  callee.object.type === "Identifier" &&
  callee.object.name === "Object" &&
  callee.property.type === "Identifier" &&
  callee.property.name === "assign";

const noAssignOntoExisting = defineRule({
  create: (context) => ({
    CallExpression: (node) => {
      const [target] = node.arguments;
      if (isObjectAssign(node.callee) && target !== undefined && !isOwnTarget(target)) {
        context.report({ node, message: MESSAGE });
      }
    },
  }),
});

/**
 * A type's fields and lists are readonly: a field or index signature without `readonly`, or a list
 * type without it (`T[]`, not `readonly T[]`), is refused where it belongs to a declared type: a
 * field, a type alias or interface, a parameter or a return. A list a value owns isn't (a local
 * list a function fills and returns, a type argument in an expression, a class's own field). One
 * meant to be written in place says so with a tag, "mutable" and why, in its docblock, or its type's,
 * for every field of it; a tag without its reason is refused. Tests are left alone.
 */
const FIELD_MESSAGE =
  "A field is readonly unless it's meant to be written in place: add readonly, or make a new object.";
const LIST_MESSAGE =
  "A list type is readonly unless it's meant to be written in place: readonly T[], or make a new list.";

/** Whether `node`, a list type, is already `readonly T[]`. */
const isReadonlyList = (node: ESTree.TSArrayType): boolean =>
  node.parent.type === "TSTypeOperator" && node.parent.operator === "readonly";

/** Where a list type belongs to a declared type: a field, a type, a parameter or a return. */
const DECLARED: ReadonlySet<Kind> = new Set<Kind>([
  "TSPropertySignature",
  "TSIndexSignature",
  "TSTypeAliasDeclaration",
  "TSInterfaceDeclaration",
  "ArrowFunctionExpression",
  "FunctionDeclaration",
  "FunctionExpression",
  "TSFunctionType",
  "TSMethodSignature",
  "TSDeclareFunction",
]);

/**
 * Where a list type is a value's own, made there: a variable's annotation (a list a function fills
 * and returns), a type argument in an expression (`new Map<string, string[]>()`), a cast, or a
 * class's field, its own state.
 */
const OWNED: ReadonlySet<Kind> = new Set<Kind>([
  "VariableDeclarator",
  "CallExpression",
  "NewExpression",
  "TSAsExpression",
  "TSSatisfiesExpression",
  "PropertyDefinition",
]);

/** Whether `node`, a list type, belongs to a declared type: the first owner above it says. */
const isDeclaredList = ({ parent }: ESTree.Node): boolean =>
  parent === null ||
  DECLARED.has(parent.type) ||
  (!OWNED.has(parent.type) && isDeclaredList(parent));

/**
 * A field holding a callback is readonly, always: a "mutable" tag doesn't excuse it (the user,
 * 2026-11-17: "i think functions should always be readonly", then "callbacks, too").
 */
const CALLBACK_MESSAGE =
  "A field holding a callback is readonly, always: hand a new callback in, never swap one in place.";

/** Whether `type` is a function's, or a union with one (`(() => void) | undefined`). */
const holdsFunction = (type: ESTree.TSType | undefined): boolean =>
  type?.type === "TSFunctionType" ||
  (type?.type === "TSUnionType" && type.types.some((member) => holdsFunction(member)));

/** Whether `node`, a field, holds a callback: its type a function's, or a union with one. */
const isCallback = (node: ESTree.TSPropertySignature): boolean =>
  holdsFunction(node.typeAnnotation?.typeAnnotation);

const BARE_TAG_MESSAGE = "@mutable says why it's written in place: @mutable <why>.";

/** Where a "mutable" tag may sit: on a field, or on the type every field of which it covers. */
const TAGGABLE: ReadonlySet<Kind> = new Set<Kind>([
  "TSPropertySignature",
  "TSIndexSignature",
  "TSInterfaceDeclaration",
  "TSTypeAliasDeclaration",
]);

/** A "mutable" tag in a docblock, with or without its reason. */
const MUTABLE_TAG = /@mutable\b/u;

/** The tag followed, on its line, by its reason. */
const MUTABLE_WITH_REASON = /@mutable[ \t]+[^\s*]/u;

/** What a docblock says of being written in place: nothing, a tag with its reason, or a bare tag. */
type MutableSaid = "none" | "said" | "bare";

/** What `docblock` says of being written in place: no tag, a tag with its reason, or a bare one. */
const saidIn = (docblock: ESTree.Comment["value"]): MutableSaid => {
  if (!MUTABLE_TAG.test(docblock)) {
    return "none";
  }
  return MUTABLE_WITH_REASON.test(docblock) ? "said" : "bare";
};

/** What `node`'s docblock says of being written in place. */
const saidOf = ({ sourceCode }: Context, node: ESTree.Node): MutableSaid => {
  const placed = node.parent?.type === "ExportNamedDeclaration" ? node.parent : node;
  const last = sourceCode.getCommentsBefore(placed).at(-1);
  return saidIn(last?.type === "Block" && last.value.startsWith("*") ? last.value : "");
};

/** What `node`, or the field or type it's in, says of being written in place: the nearest that says anything. */
const allowanceOf = (context: Context, node: ESTree.Node | null): MutableSaid => {
  if (node === null) {
    return "none";
  }
  const said = TAGGABLE.has(node.type) ? saidOf(context, node) : "none";
  return said === "none" ? allowanceOf(context, node.parent) : said;
};

/** readonly-fields' visitor, which code-smells also runs on tests (src/codeSmells/). */
const readonlyFieldsVisitor = (context: Context): Visitor => {
  /** Reports `node`, mutable, unless a tag with its reason allows it. */
  const check = (node: ESTree.Node, message: Message): void => {
    const said = allowanceOf(context, node);
    if (said !== "said") {
      context.report({ node, message: said === "bare" ? BARE_TAG_MESSAGE : message });
    }
  };
  return {
    TSPropertySignature: (node) => {
      if (!node.readonly && isCallback(node)) {
        context.report({ node, message: CALLBACK_MESSAGE });
      } else if (!node.readonly) {
        check(node, FIELD_MESSAGE);
      }
    },
    TSIndexSignature: (node) => {
      if (!node.readonly) {
        check(node, FIELD_MESSAGE);
      }
    },
    TSArrayType: (node) => {
      if (!isReadonlyList(node) && isDeclaredList(node)) {
        check(node, LIST_MESSAGE);
      }
    },
  };
};

const readonlyFields = defineRule({ create: readonlyFieldsVisitor });

const immutablePlugin = definePlugin({
  meta: { name: "immutable" },
  rules: {
    "inferred-readonly": inferredReadonly,
    "no-assign-onto-existing": noAssignOntoExisting,
    "readonly-fields": readonlyFields,
  },
});

export { noAssignOntoExisting, readonlyFields, readonlyFieldsVisitor };
export default immutablePlugin;
