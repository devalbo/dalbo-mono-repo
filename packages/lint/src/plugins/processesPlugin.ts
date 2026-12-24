/** From bfg-mono-repo's tooling/scripts/src/lint/processesPlugin.ts at 7ce6e0de0. */
import { definePlugin, defineRule } from "@oxlint/plugins";
import type { ESTree } from "@oxlint/plugins";

/**
 * One shared way to start a process (roadmap slice-197; the user, 2026-11-15: "i'd like all of
 * these type of spawning actions to be in a utility and shared... i don't want one-offs for stuff
 * that could be orphaned"): node:child_process is the processes package's alone, in its two files
 * that start programs, so every program anything starts has its wait limited and is stopped with
 * its parent.
 */

/** The module's names: with Node's prefix, and without. */
const CHILD_PROCESS = new Set<string>(["node:child_process", "child_process"]);

/**
 * The files that may import it, from the repo's root: the processes package's spawning file, and
 * its supervisor's entry, which `run` starts with node (roadmap slice-197b).
 */
const NODE_FILES: readonly string[] = [
  "packages/foundation/processes/src/spawning.ts",
  "packages/foundation/processes/src/supervise.ts",
];

const MESSAGE =
  "Start a program through @brute-force-games/processes (run or start, or a test's withServer from its ./testing), never node:child_process: its waits are limited and its children stopped with their parent (roadmap slice-197).";

/** Whether `filename` is one of the processes package's files that may start programs. */
const isSpawningFile = (filename: string): boolean =>
  NODE_FILES.some((file) => filename.replaceAll("\\", "/").endsWith(`/${file}`));

/** Whether `source`, a module named in an import or export, is node:child_process. */
const namesChildProcess = (source: ESTree.Expression | null): boolean =>
  source?.type === "Literal" && typeof source.value === "string" && CHILD_PROCESS.has(source.value);

/** node:child_process imported, re-exported or loaded anywhere but the processes package's file. */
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
