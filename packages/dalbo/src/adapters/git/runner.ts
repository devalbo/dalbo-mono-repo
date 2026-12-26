import type { FilePath, BranchName } from "dalbo-facts";
import type { z } from "zod";
import {
  type ProcessOutput,
  type Processes,
  type ToolArg,
  toolArgSchema,
  type ToolInput,
  type ToolOutput,
  toolOutputSchema,
  toolSchema,
} from "#src/adapters/ports.ts";

const GIT = toolSchema.parse("git");

/** What git printed, trimmed; a throw with git's own words when it failed. */
export const outputOf = (args: readonly ToolArg[], result: ProcessOutput): ToolOutput => {
  if (result.code !== 0) {
    throw new Error(
      `git ${args.join(" ")} failed (exit ${String(result.code)}): ${result.stderr.trim()}`,
    );
  }
  return toolOutputSchema.parse(result.stdout.trim());
};

/** A ref for a branch, in full, so a tag or a file of the same name can't be taken for it. */
export const headOf = (branch: BranchName): ToolArg => toolArgSchema.parse(`refs/heads/${branch}`);

/** Git on whatever runs processes: its result as it is, or its output, failing loudly. */
export interface Runner {
  readonly run: (
    cwd: FilePath,
    input: ToolInput | null,
    raw: readonly z.input<typeof toolArgSchema>[],
  ) => Promise<{ readonly args: readonly ToolArg[]; readonly result: ProcessOutput }>;
  readonly git: (
    cwd: FilePath,
    ...raw: readonly z.input<typeof toolArgSchema>[]
  ) => Promise<ToolOutput>;
}

/** Git run through `processes`. */
export const runnerOver = (processes: Processes): Runner => {
  // Its arguments are this file's own words, branded as they go.
  const run: Runner["run"] = async (cwd, input, raw) => {
    const args = raw.map((arg) => toolArgSchema.parse(arg));
    return { args, result: await processes.run(GIT, args, cwd, input) };
  };
  return {
    run,
    git: async (cwd, ...raw) => {
      const { args, result } = await run(cwd, null, raw);
      return outputOf(args, result);
    },
  };
};
