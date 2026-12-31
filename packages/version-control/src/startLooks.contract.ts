import type { ShownWords } from "dalbo-brands";
import type { BranchName, Commit, FilePath } from "dalbo-facts";
import type { Answer } from "./answers.contract.ts";
import type { AddedFile } from "./branches.contract.ts";

/** A folder this repo is checked out in, which may be gone from the disk. */
export interface Worktree {
  readonly folder: FilePath;
  readonly head: Commit | null;
  /** Null: no branch, at a commit. */
  readonly branch: BranchName | null;
  /** Why it's locked, empty where no reason was given; null: not locked. */
  readonly mark: ShownWords | null;
  /** The main checkout, which is never a start's own. */
  readonly main: boolean;
}

/** What a branch has of its own, past the line of the branch it's from; `from`, the commit it leaves that line at. */
export type BranchHas =
  | { readonly is: "not-there" }
  | { readonly is: "nothing"; readonly from: Commit }
  /** One commit, which adds these files and does nothing else. */
  | { readonly is: "one-commit"; readonly from: Commit; readonly files: readonly AddedFile[] }
  /** Work on it, or it isn't from that line. */
  | { readonly is: "more" };

/** What a start by `--in` asks before it makes anything (slice-044, Design 6). None of it changes anything. */
export interface StartLooks {
  /** Every folder the repo is checked out in, the main checkout first. */
  readonly worktrees: (cwd: FilePath) => Promise<Answer<readonly Worktree[]>>;
  readonly branchHas: (
    cwd: FilePath,
    branch: BranchName,
    onto: BranchName,
  ) => Promise<Answer<BranchHas>>;
}
