import { z } from "zod";
import { type Commit, commitSchema, filePathSchema } from "dalbo-facts";
import {
  type ProcessOutput,
  type Processes,
  toolArgSchema,
  toolSchema,
} from "#src/adapters/ports.ts";
import type { TriedMerges } from "./conflicts.contract.ts";

/**
 * git, asked whether two commits merge (slice-048, Designs 5 to 8). It's only ever given commits, since it ends 1 for a
 * name it doesn't know as it does for a conflict; and an end that says neither is thrown, so a failure is never an answer.
 */

/** What dalbo's context has of it. */
export interface ContextMerges {
  readonly merges: TriedMerges;
}

const GIT = toolSchema.parse("git");
const ARGS = z.array(toolArgSchema);
const TRYING = ["merge-tree", "--write-tree", "-z", "--name-only", "--no-messages"];

const failed = (what: "rev-parse" | "merge-tree", { code, stderr }: ProcessOutput): never => {
  const words = stderr.trim();
  throw new Error(
    `git ${what} failed (exit ${String(code)}): ${words === "" ? "it said nothing" : words}`,
  );
};

/** The tree git printed first, and the files after it; no tree, no answer. */
const printedBy = ({ stdout }: ProcessOutput) => {
  const [tree = "", ...files] = stdout.split("\0").filter((each) => each !== "");
  return { hasTree: /^[0-9a-f]{40,64}$/u.test(tree), files };
};

export const gitTriedMerges = ({ run }: Pick<Processes, "run">): TriedMerges => ({
  headOf: async (cwd, branch): Promise<Commit | null> => {
    const asked = ["rev-parse", "--quiet", "--verify", `refs/heads/${branch}^{commit}`];
    const found = await run(GIT, ARGS.parse(asked), cwd, null);
    if (found.code === 0) return commitSchema.parse(found.stdout.trim());
    // quiet: a branch that isn't there ends 1 with nothing said
    return found.code === 1 && found.stderr === "" ? null : failed("rev-parse", found);
  },
  between: async (cwd, onto, head) => {
    const tried = await run(GIT, ARGS.parse([...TRYING, onto, head]), cwd, null);
    const { hasTree, files } = printedBy(tried);
    if (tried.code === 0 && hasTree && files.length === 0) return [];
    if (tried.code === 1 && hasTree && files.length > 0) {
      return files.map((file) => filePathSchema.parse(file));
    }
    return failed("merge-tree", tried);
  },
});
