/** From bfg-mono-repo's tooling/scripts/src/lint/processesPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { Context, ESTree } from "@oxlint/plugins";
import { textAt } from "./syntax.ts";
import type { SourceText } from "./syntax.ts";

/**
 * Few places start a process (bfg's user, 2026-11-15: "i'd like all of these type of spawning
 * actions to be in a utility and shared... i don't want one-offs for stuff that could be
 * orphaned"). dalbo has no package for it, so node:child_process is for a package's bin/, which is
 * where its code meets the machine, and for the two files in a src/ that start programs.
 */

/** The module's names: with Node's prefix, and without. */
const CHILD_PROCESS = new Set<SourceText>(["node:child_process", "child_process"]);

/** The files that may import it: a package's bin/, dalbo's adapter for Node, and the hold on a test's programs. */
const NODE_FILES =
  /\/packages\/(?:[a-z-]+\/bin\/.+|dalbo\/src\/adapters\/node|vitest-preset\/src\/inTests\/programLimitHeld)\.ts$/u;

const MESSAGE =
  "Start a program from a package's bin/ or dalbo's adapter for Node, handed in as a port, never by node:child_process here.";

/** Whether `filename` is one of the files that may start programs. */
const isSpawningFile = (filename: Context["filename"]): boolean =>
  NODE_FILES.test(filename.replaceAll("\\", "/"));

/** Whether `source`, a module named in an import or export, is node:child_process. */
const namesChildProcess = (source: ESTree.Expression | null): boolean =>
  CHILD_PROCESS.has(textAt(source) ?? "");

/** node:child_process imported, re-exported or loaded anywhere but in those files. */
const noChildProcess = defineRule({
  create: (context) => {
    if (isSpawningFile(context.filename)) {
      return {};
    }
    const check = (node: ESTree.Node, source: ESTree.Expression | null): void => {
      if (namesChildProcess(source)) {
        context.report({ node, message: MESSAGE });
      }
    };
    return {
      ImportDeclaration: (node) => {
        check(node, node.source);
      },
      ExportNamedDeclaration: (node) => {
        check(node, node.source);
      },
      ExportAllDeclaration: (node) => {
        check(node, node.source);
      },
      ImportExpression: (node) => {
        check(node, node.source);
      },
    };
  },
});

export { noChildProcess };
export default definePlugin({
  meta: { name: "processes" },
  rules: { "no-child-process": noChildProcess },
});
