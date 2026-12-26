import type { Blob, BranchName, Commit, PlanPath, SliceId } from "dalbo-facts";
import type { StartInto } from "./startSteps.contract.ts";

/** A file the first commit of a slice's branch added: its path in the repo, and its contents' hash. */
export interface AddedFile {
  readonly path: PlanPath;
  readonly blob: Blob;
}

/**
 * What a slice's branch began with, as `Code` finds it, against the branch it started on (`main`,
 * or its parent's): not there; there, with nothing of its own yet; or its first commit, that
 * commit's parent (where the branch started, R16) and the files it added. `onto-missing` when the
 * branch it started on isn't there, so there's nothing to tell its first commit by.
 */
export type BranchStart =
  | { readonly kind: "missing" }
  | { readonly kind: "onto-missing" }
  | { readonly kind: "empty" }
  | {
      readonly kind: "began";
      readonly commit: Commit;
      readonly parent: Commit;
      readonly added: readonly AddedFile[];
    };

/**
 * What `startSlice` is asked for: a slice's branch, with one commit adding its plan; or, for a
 * purpose subslice, which has none, the branch alone (slice-003a2a, Design 6).
 */
export interface SliceStartAsked {
  readonly slice: SliceId;
  readonly branch: BranchName;
  /** The commit the branch starts on. */
  readonly onto: Commit;
  /** The plan, its place in the repo and its text's hash: written into the working copy already, to be committed; or none. */
  readonly plan: AddedFile | null;
  /**
   * Whether the branch is there already, with no commit of its own: then it's switched to, not
   * made (cl-rp1's finding 2 on slice-002a: `git switch -c` refuses a branch that's there).
   */
  readonly made: boolean;
  /** The folder to make and start it in, by `--in`; null, the one it's run in, its steps printed. */
  readonly into: StartInto | null;
}
