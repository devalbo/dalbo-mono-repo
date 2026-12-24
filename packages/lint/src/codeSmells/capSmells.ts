/** From bfg-mono-repo's tooling/scripts/src/ratchets/codeSmells/capSmells.ts at 7ce6e0de0. */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { LIMITS, limitsWith, overridesOf } from "@brute-force-games/limits";
import type { Limits, Most } from "@brute-force-games/limits";
import { defineRule } from "@oxlint/plugins";
import type { Context, ESTree } from "@oxlint/plugins";

/**
 * code-smells' rules for code near its cap (roadmap slice-257, D; the user, 2026-11-24: "we should
 * add files at 295-300 lines as a code smell", "it should really be a function of the lint limit
 * (if at 98% or more)", then "yes, funciton line limit is a good idea"): a file at 98% or more of
 * its package's `fileLines`, and a function at 98% or more of its `functionLines`, each counted as
 * the lint counts it, blank lines and comments in, so code squeezed in to fit shows.
 */

/** How near its cap a file or a function is a smell: 98% of it, or more. */
const NEAR = 0.98;

/** A source file's text, as oxlint gives a rule it. */
type SourceText = Context["sourceCode"]["text"];

/** A path on disk, as oxlint gives a rule its source file's. */
type SourceFile = Context["filename"];

/** The lines from which a file or function of `cap` lines is near it: 294 of 300, 49 of 50. */
const nearOf = (cap: Most) => Math.ceil(cap * NEAR);

/** The folder holding a package.json at or above `folder`, if any. */
const packageFolderAbove = (folder: SourceFile): SourceFile | undefined => {
  if (existsSync(join(folder, "package.json"))) {
    return folder;
  }
  const parent = dirname(folder);
  return parent === folder ? undefined : packageFolderAbove(parent);
};

/** The limits of the package the file at `filename` is in: its own over the style guide's. */
const limitsOf = (filename: SourceFile): Limits => {
  const folder = packageFolderAbove(dirname(filename));
  if (folder === undefined) {
    return LIMITS;
  }
  const text = readFileSync(join(folder, "package.json"), "utf8");
  return limitsWith(overridesOf(JSON.parse(text)));
};

/** The lines of `text`, as the lint counts them: a last newline ends a line, not starts one. */
const linesIn = (text: SourceText) => {
  const lines = text.split("\n").length;
  return text.endsWith("\n") ? lines - 1 : lines;
};

/** A file at 98% or more of its package's `fileLines`. */
const nearFileCapRule = defineRule({
  create: (context) => ({
    Program: (node) => {
      const cap = limitsOf(context.filename).fileLines;
      if (linesIn(context.sourceCode.text) >= nearOf(cap)) {
        context.report({ node, message: `a file near its ${String(cap)}-line cap` });
      }
    },
  }),
});

/** A function at 98% or more of its package's `functionLines`. */
const nearFunctionCapRule = defineRule({
  create: (context) => {
    const cap = limitsOf(context.filename).functionLines;
    const check = (node: ESTree.Node): void => {
      if (linesIn(context.sourceCode.text.slice(node.start, node.end)) >= nearOf(cap)) {
        context.report({ node, message: `a function near its ${String(cap)}-line cap` });
      }
    };
    return {
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    };
  },
});

export { nearFileCapRule, nearFunctionCapRule, packageFolderAbove };
