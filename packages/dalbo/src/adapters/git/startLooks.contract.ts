import type { ShownWords } from "dalbo-brands";
import type { BranchName, Commit, FilePath } from "dalbo-facts";
import type { AddedFile } from "#src/adapters/ports.ts";

/** A folder git has this repo checked out in, which may be gone from the disk: git says so only of one with no lock. */
export interface Worktree {
  readonly folder: FilePath;
  readonly head: Commit | null;
  /** Null: no branch, at a commit. */
  readonly branch: BranchName | null;
  /** Git's reason for its lock on it, empty where none was given; null: not locked. */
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
  readonly worktrees: (cwd: FilePath) => Promise<readonly Worktree[]>;
  /** Whether `commit` is on `onto`'s line, by first parents: what it has been at. */
  readonly onLine: (cwd: FilePath, onto: BranchName, commit: Commit) => Promise<boolean>;
  /** Each file in `folder` that isn't as committed, a new one too, from its top. */
  readonly changed: (folder: FilePath) => Promise<readonly FilePath[]>;
  readonly branchHas: (cwd: FilePath, branch: BranchName, onto: BranchName) => Promise<BranchHas>;
}
