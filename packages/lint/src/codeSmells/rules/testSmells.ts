/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/testSmells.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { Context, ESTree } from "@oxlint/plugins";
import type { Name } from "#src/plugins/syntax.ts";
import { partOfLinted } from "./smells.ts";

/**
 * code-smells' rules for tests alone (roadmap slice-221): a section comment crowded against what's
 * above it, and a test with no section comment at all (the user, 2026-11-17: "and tests that don't
 * have some form of that pattern").
 */

/** An Arrange, Act or Assert comment, or a joined one (`// Act, Assert`). */
const SECTION = /^\s*(?:Arrange|Act|Assert)\b/u;

/** Whether `comment` names a test's section. */
const isSection = (comment: ESTree.Comment): boolean =>
  comment.type === "Line" && SECTION.test(comment.value);

/** A blank line right before what follows, past the indent. */
const BLANK_BEFORE = /\n[ \t]*\n[ \t]*$/u;

/** Whether `before`, the text ahead of a comment, leaves a blank line or opens a block. */
const isSpaced = (before: Context["sourceCode"]["text"]): boolean =>
  BLANK_BEFORE.test(before) || before.trimEnd().endsWith("{");

/**
 * A section comment with no blank line before it (the user, 2026-11-17: "i'd like a new line
 * before the // Arrange, // Act, // Assert lines to enhance readability"), unless it opens its
 * block, where the formatter keeps none.
 */
const aaaCrowdedRule = defineRule({
  create: (context) => ({
    Program: () => {
      if (partOfLinted(context) !== "tests") {
        return;
      }
      const { text } = context.sourceCode;
      for (const comment of context.sourceCode.getAllComments().filter((each) => isSection(each))) {
        if (!isSpaced(text.slice(0, comment.start))) {
          context.report({ loc: comment.loc, message: "a section comment, crowded" });
        }
      }
    },
  }),
});

/** The names a test is declared by. */
const TEST_NAMES: ReadonlySet<Name> = new Set<Name>(["it", "test"]);

/** What may follow a test's name and still declare a test: `it.only`, `test.skip.each(…)`. */
const MODIFIERS: ReadonlySet<Name> = new Set<Name>([
  "only",
  "skip",
  "each",
  "for",
  "concurrent",
  "sequential",
  "fails",
  "skipIf",
  "runIf",
]);

/**
 * Whether `callee` declares a test: `it`, `test`, `it.only`, `it.each(…)`, `test.skip.each(…)`;
 * never `test.describe` or `test.step`, Playwright's groups and steps.
 */
const isTestCallee = (callee: ESTree.Node): boolean => {
  if (callee.type === "Identifier") {
    return TEST_NAMES.has(callee.name);
  }
  if (callee.type === "MemberExpression") {
    return (
      callee.property.type === "Identifier" &&
      MODIFIERS.has(callee.property.name) &&
      isTestCallee(callee.object)
    );
  }
  return callee.type === "CallExpression" && isTestCallee(callee.callee);
};

/** The function a test runs, its last argument, when it's written there. */
const bodyOf = (node: ESTree.CallExpression): ESTree.Node | undefined => {
  const last = node.arguments.at(-1);
  return last?.type === "ArrowFunctionExpression" || last?.type === "FunctionExpression"
    ? last
    : undefined;
};

/** A test with no Arrange, Act or Assert comment anywhere in it. */
const noAaaRule = defineRule({
  create: (context) => {
    if (partOfLinted(context) !== "tests") {
      return {};
    }
    const sections = (): readonly ESTree.Comment[] =>
      context.sourceCode.getAllComments().filter((each) => isSection(each));
    return {
      CallExpression: (node) => {
        const body = isTestCallee(node.callee) ? bodyOf(node) : undefined;
        if (
          body !== undefined &&
          !sections().some(({ start }) => start > body.start && start < body.end)
        ) {
          context.report({ node, message: "a test with no section comment" });
        }
      },
    };
  },
});

export { aaaCrowdedRule, noAaaRule };
