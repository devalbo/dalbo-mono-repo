import { type BranchName, type Commit, commitSchema, type FilePath } from "dalbo-facts";
import { answerOf, headOf, type Runner, type WordWritten } from "#src/runner.ts";

/** The commit a ref names, or null where there's no such ref. A ref by its whole name, since a tag's is taken before a branch's. */
export const commitAt = async (
  { run }: Runner,
  cwd: FilePath,
  ref: WordWritten,
): Promise<Commit | null> => {
  const asked = ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`];
  const { args, result } = await run(cwd, null, asked);
  const said = answerOf(args, result);
  return said === null ? null : commitSchema.parse(said);
};

/** A branch's head, or null when it isn't there. */
export const headCommit = (
  runner: Runner,
  cwd: FilePath,
  branch: BranchName,
): Promise<Commit | null> => commitAt(runner, cwd, headOf(branch));
