import type { BranchName, Commit, FilePath } from "dalbo-facts";
import type { Answer } from "./answers.contract.ts";

/** Whether two commits merge, asked (slice-048). It changes no branch, nothing staged and no file in a folder. */
export interface TriedMerges {
  /** The branch's head here; null when there's no such branch. */
  readonly headOf: (cwd: FilePath, branch: BranchName) => Promise<Answer<Commit | null>>;
  /** The files that conflict when the two are merged, none when they merge. Both are commits, never names. An end that says neither is `Failed`, in the system's words. */
  readonly between: (
    cwd: FilePath,
    onto: Commit,
    head: Commit,
  ) => Promise<Answer<readonly FilePath[]>>;
}
