import type { BranchName, Commit, FilePath } from "dalbo-facts";

/** Whether two commits merge, asked (slice-048). It changes no branch, nothing staged and no file in a folder. */
export interface TriedMerges {
  /** The branch's head here; null when there's no such branch. */
  readonly headOf: (cwd: FilePath, branch: BranchName) => Promise<Commit | null>;
  /** The files that conflict when the two are merged, none when they merge. Both are commits, never names. An end that says neither is a throw, in the system's words. */
  readonly between: (cwd: FilePath, onto: Commit, head: Commit) => Promise<readonly FilePath[]>;
}
