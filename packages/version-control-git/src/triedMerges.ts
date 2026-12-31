import { type FilePath, filePathSchema } from "dalbo-facts";
import type { Answer, TriedMerges } from "dalbo-version-control";
import { headCommit } from "#src/history/commitAt.ts";
import { answered, onward } from "./answering.ts";
import { type Ended, failedAs, type Runner } from "./runner.ts";

/**
 * git, asked whether two commits merge (slice-048, Designs 5 to 8). It's only ever given commits, since it ends 1 for a
 * name it doesn't know as it does for a conflict; and an end that says neither has failed, so a failure is never an answer.
 */

const TRYING = ["merge-tree", "--write-tree", "-z", "--name-only", "--no-messages"];

/** The tree git printed first, and the files after it; no tree, no answer. */
const printedBy = ({ stdout }: Ended) => {
  const [tree = "", ...files] = stdout.split("\0").filter((each) => each !== "");
  return { hasTree: /^[0-9a-f]{40,64}$/u.test(tree), files };
};

const conflictsIn = (result: Ended): Answer<readonly FilePath[]> => {
  const { hasTree, files } = printedBy(result);
  if (result.code === 0 && hasTree && files.length === 0) return answered([]);
  if (result.code === 1 && hasTree && files.length > 0) {
    return answered(files.map((file) => filePathSchema.parse(file)));
  }
  return failedAs(["merge-tree"], result);
};

export const gitTriedMerges = (runner: Runner): TriedMerges => ({
  headOf: (cwd, branch) => headCommit(runner, cwd, branch),
  between: async (cwd, onto, head) => {
    const tried = await runner.run(cwd, null, [...TRYING, onto, head]);
    return onward(tried, ({ result }) => conflictsIn(result));
  },
});
