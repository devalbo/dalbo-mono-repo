import { commitSchema } from "../facts/sliceSchema.ts";
import {
  type FilePath,
  filePathSchema,
  type Git,
  type ProcessOutput,
  type Processes,
  type ToolArg,
  toolArgSchema,
  type ToolOutput,
  toolOutputSchema,
  toolSchema,
} from "./ports.ts";

const GIT = toolSchema.parse("git");

/** What git printed, trimmed; a throw with git's own words when it failed. */
const outputOf = (args: readonly ToolArg[], result: ProcessOutput): ToolOutput => {
  if (result.code !== 0) {
    throw new Error(
      `git ${args.join(" ")} failed (exit ${String(result.code)}): ${result.stderr.trim()}`,
    );
  }
  return toolOutputSchema.parse(result.stdout.trim());
};

/** Git, through the git CLI, on whatever runs processes. It only reads. */
export const gitOver = (processes: Processes): Git => {
  // Its arguments are this file's own words, branded as they go.
  const git = async (cwd: FilePath, ...raw: readonly string[]): Promise<ToolOutput> => {
    const args = raw.map((arg) => toolArgSchema.parse(arg));
    return outputOf(args, await processes.run(GIT, args, cwd));
  };
  return {
    rootCommit: async (cwd) => {
      const roots = (await git(cwd, "rev-list", "--max-parents=0", "HEAD")).split("\n");
      const first = roots.at(-1);
      if (first === undefined || first === "") {
        throw new Error("git: the repo has no root commit");
      }
      return commitSchema.parse(first);
    },
    topLevel: async (cwd) => filePathSchema.parse(await git(cwd, "rev-parse", "--show-toplevel")),
  };
};
