import { shownWords } from "dalbo-brands";
import { commitSchema, filePathSchema } from "dalbo-facts";
import { type TriedMerges, VersionControlFailedError } from "dalbo-version-control";
import { type Ended, headOf, type Runner } from "./runner.ts";

/**
 * git, asked whether two commits merge (slice-048, Designs 5 to 8). It's only ever given commits, since it ends 1 for a
 * name it doesn't know as it does for a conflict; and an end that says neither is thrown, so a failure is never an answer.
 */

const TRYING = ["merge-tree", "--write-tree", "-z", "--name-only", "--no-messages"];

const failed = (what: "rev-parse" | "merge-tree", { code, stderr }: Ended) => {
  const words = stderr.trim();
  return new VersionControlFailedError(
    shownWords(
      `git ${what} failed (exit ${String(code)}): ${words === "" ? "it said nothing" : words}`,
    ),
  );
};

/** The tree git printed first, and the files after it; no tree, no answer. */
const printedBy = ({ stdout }: Ended) => {
  const [tree = "", ...files] = stdout.split("\0").filter((each) => each !== "");
  return { hasTree: /^[0-9a-f]{40,64}$/u.test(tree), files };
};

export const gitTriedMerges = ({ run }: Runner): TriedMerges => ({
  headOf: async (cwd, branch) => {
    const asked = ["rev-parse", "--quiet", "--verify", `${headOf(branch)}^{commit}`];
    const { result } = await run(cwd, null, asked);
    if (result.code === 0) return commitSchema.parse(result.stdout.trim());
    // quiet: a branch that isn't there ends 1 with nothing said
    if (result.code === 1 && result.stderr === "") return null;
    // fails loudly: neither a commit nor "no such branch"
    throw failed("rev-parse", result);
  },
  between: async (cwd, onto, head) => {
    const { result } = await run(cwd, null, [...TRYING, onto, head]);
    const { hasTree, files } = printedBy(result);
    if (result.code === 0 && hasTree && files.length === 0) return [];
    if (result.code === 1 && hasTree && files.length > 0) {
      return files.map((file) => filePathSchema.parse(file));
    }
    // fails loudly: it says neither that they merge nor that they conflict
    throw failed("merge-tree", result);
  },
});
