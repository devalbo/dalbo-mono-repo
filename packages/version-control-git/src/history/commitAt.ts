import { type BranchName, type Commit, commitSchema, type FilePath } from "dalbo-facts";
import { answerOf, headOf, type Runner, type WordWritten } from "#src/runner.ts";

/** What git says to a name: what it names, or null where there's no such name. */
const named = async ({ run }: Runner, cwd: FilePath, name: WordWritten): Promise<Commit | null> => {
  const { args, result } = await run(cwd, null, ["rev-parse", "--verify", "--quiet", name]);
  const said = answerOf(args, result);
  return said === null ? null : commitSchema.parse(said);
};

/**
 * The commit a ref names, or null where there's no such ref. A ref by its whole name, since a tag's is taken before a branch's. **Not looked
 * for:** git says the same of a commit that's gone as of a ref that isn't there, so whatever is then asked of it is what fails (VCS-24).
 */
export const commitAt = (runner: Runner, cwd: FilePath, ref: WordWritten): Promise<Commit | null> =>
  named(runner, cwd, ref);

/** A commit asked for by its hash, looked for: null where it isn't here. */
export const commitHere = (runner: Runner, cwd: FilePath, commit: Commit): Promise<Commit | null> =>
  named(runner, cwd, `${commit}^{commit}`);

/** A branch's head, or null when it isn't there. */
export const headCommit = (
  runner: Runner,
  cwd: FilePath,
  branch: BranchName,
): Promise<Commit | null> => commitAt(runner, cwd, headOf(branch));
