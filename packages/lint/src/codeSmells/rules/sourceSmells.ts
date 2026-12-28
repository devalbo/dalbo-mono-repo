/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/sourceSmells.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * code-smells' rules on code: a `let` (bfg's user, 2026-11-17: "i think let is kind of a code smell"), a hand narrowing of
 * an untyped value, and a default export outside the files a tool loads by theirs ("Named exports only, tool files
 * excepted (Recommended)", 2026-12-04). How its files import one another is importSmells.ts'.
 */

const letRule = defineRule({
  create: (context) => ({
    VariableDeclaration: (node) => {
      if (node.kind === "let") {
        context.report({ node, message: "a let" });
      }
    },
  }),
});

/** Whether `node` is `typeof <something>`. */
const isTypeof = (node: ESTree.Node): boolean =>
  node.type === "UnaryExpression" && node.operator === "typeof";

/** Whether `node` is the string `"object"`. */
const isObjectWord = (node: ESTree.Node): boolean =>
  node.type === "Literal" && node.value === "object";

/** The comparisons a narrowing is made with. */
type Comparison = ESTree.BinaryExpression["operator"];
const EQUALITIES: ReadonlySet<Comparison> = new Set<Comparison>(["===", "!==", "==", "!="]);

/** Whether `node` compares a `typeof` with `"object"`, either way round. */
const isObjectTypeof = (node: ESTree.BinaryExpression): boolean =>
  EQUALITIES.has(node.operator) &&
  ((isTypeof(node.left) && isObjectWord(node.right)) ||
    (isTypeof(node.right) && isObjectWord(node.left)));

/** Whether `node` asks `"key" in x`, a key written out. */
const isKeyIn = (node: ESTree.BinaryExpression): boolean =>
  node.operator === "in" && node.left.type === "Literal" && typeof node.left.value === "string";

/** `typeof x === "object"` or `"key" in x`: a value read by hand, where a schema would read it. */
const handNarrowingRule = defineRule({
  create: (context) => ({
    BinaryExpression: (node) => {
      if (isObjectTypeof(node) || isKeyIn(node)) {
        context.report({ node, message: "a hand narrowing" });
      }
    },
  }),
});

/**
 * The files a tool loads by their default export: a story, a tool's config (`*.config.ts`, a
 * Vitest config `*.vitest.ts`, `vitest.*.ts` or `*Config.ts`, knip's, Storybook's folder), a
 * declarations file (a CSS module's, or the ambient one declaring them), and an oxlint plugin.
 */
const TOOL_FILE =
  /(?:\.stories\.tsx|\.config\.[cm]?ts|\.vitest\.ts|Config\.ts|\.d\.(?:css\.)?ts|Plugin\.ts)$|(?:^|\/)(?:knip|vitest\.[^/]+)\.ts$|(?:^|\/)\.storybook\//u;

/** Whether `node` names its export `default`: `export { x as default }`. */
const isDefaultName = (node: ESTree.ExportNamedDeclaration): boolean =>
  node.specifiers.some(
    ({ exported }) =>
      (exported.type === "Identifier" ? exported.name : exported.value) === "default",
  );

/** A default export, outside the files a tool loads by theirs. */
const defaultExportRule = defineRule({
  create: (context) => {
    if (TOOL_FILE.test(context.filename)) {
      return {};
    }
    return {
      ExportDefaultDeclaration: (node) => {
        context.report({ node, message: "a default export" });
      },
      ExportNamedDeclaration: (node) => {
        if (isDefaultName(node)) {
          context.report({ node, message: "a default export" });
        }
      },
    };
  },
});

export { defaultExportRule, handNarrowingRule, letRule };
