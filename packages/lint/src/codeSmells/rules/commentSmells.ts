/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/commentSmells.ts at 7ce6e0de0. */
import { defineRule } from "@oxlint/plugins";
import type { Diagnostic, ESTree } from "@oxlint/plugins";
import { readonlyFieldsVisitor } from "#src/immutable/immutablePlugin.ts";
import { partOfLinted } from "./smells.ts";

/**
 * code-smells' rules on what's said beside the code (roadmap slice-221): a `@ts-ignore` or
 * `@ts-expect-error`, a lint-disable comment, and a field or list written in place. Outside tests
 * the lint refuses a mutable field or list unless a tag, "mutable" and why, says so, and there the
 * tags are counted; tests are left out of that lint, so there it's each field and list the lint
 * would refuse (the user, 2026-11-17: "readonly should be a codesmell thing even for testing
 * files, though").
 */

/** A comment that turns the lint off, and one that has the compiler let an error by, each as oxc gives its text. */
const DISABLE = /^\s*(?:oxlint|eslint)-disable(?:-next-line|-line)?(?:\s+[\s\S]*)?$/u;
const EXPECTATION = /^\s*@ts-(?:expect-error|ignore)\b/u;

/** A rule reporting each comment that `matches`, with `message`. */
const commentRule = (
  matches: (text: ESTree.Comment["value"]) => boolean,
  message: NonNullable<Diagnostic["message"]>,
) =>
  defineRule({
    create: (context) => ({
      Program: () => {
        for (const comment of context.sourceCode.getAllComments()) {
          if (matches(comment.value)) {
            context.report({ loc: comment.loc, message });
          }
        }
      },
    }),
  });

const tsSuppressionRule = commentRule(
  (text) => EXPECTATION.test(text),
  "a @ts-ignore or @ts-expect-error",
);

const lintDisableRule = commentRule((text) => DISABLE.test(text), "a lint-disable comment");

/** A tag that lets a field or a list be written in place, in a comment. */
const MUTABLE_TAG = /@mutable\b/gu;

/** Each such tag outside tests; each field and list without `readonly` in them. */
const mutableRule = defineRule({
  create: (context) => {
    if (partOfLinted(context) === "tests") {
      return readonlyFieldsVisitor(context);
    }
    return {
      Program: () => {
        const tags = context.sourceCode
          .getAllComments()
          .flatMap((comment) => Array.from(comment.value.matchAll(MUTABLE_TAG), () => comment.loc));
        for (const loc of tags) {
          context.report({ loc, message: "a @mutable tag" });
        }
      },
    };
  },
});

export { lintDisableRule, mutableRule, tsSuppressionRule };
