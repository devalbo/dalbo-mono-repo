import type { Inferred } from "dalbo-brands";
import {
  type Blob,
  type BranchName,
  branchNameSchema,
  type Commit,
  type FilePath,
  type PlanPath,
  planPathSchema,
  type SliceId,
} from "dalbo-facts";
import { z } from "zod";
import type { Answer } from "./answers.contract.ts";
import type { DoSteps, StartInto, StepsDone } from "./startSteps.contract.ts";

/** A slice's branch: made, and what it has (slices 002, 044 and 059). */

/** A file the first commit of a slice's branch added: its path in the repo, and its contents' hash. */
export interface AddedFile {
  readonly path: PlanPath;
  readonly blob: Blob;
}

/**
 * What a slice's branch began with, against the branch it started on (`main`,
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
   * made (cl-rp1's finding 2 on slice-002a: a branch that's there can't be made again).
   */
  readonly made: boolean;
  /** The folder to make and start it in, by `--in`; null, the one it's run in, its steps printed. */
  readonly into: StartInto | null;
}

/** A started slice's branch, to be looked for: `onto`, the one it started on, `main` for most; `plan`, where its first commit put its plan. */
export const branchAskedSchema = z.strictObject({
  branch: branchNameSchema,
  onto: branchNameSchema,
  plan: planPathSchema,
});
export type BranchAsked = Inferred<typeof branchAskedSchema>;

/**
 * What there is of it. `on-main` and `on-started-on`: every commit it has is there, and so is its plan; `on-main` where it's both, and always where it started on
 * `main`. `nothing-yet`: every commit is on one of them, and its plan is on neither, so none is its own.
 */
export const branchAtSchema = z.enum([
  "gone",
  "nothing-yet",
  "own-work",
  "on-main",
  "on-started-on",
]);
export type BranchAt = Inferred<typeof branchAtSchema>;

/**
 * An answer for each asked, in the order asked. **As few questions as there are branches started on, never one a slice.**
 *
 * **A branch started on that isn't there has nothing on it:** `main` alone answers for that slice, `own-work` where it's not all there, and every other slice asked
 * has its answer. It reads, and changes nothing. A failure of any other kind is `Failed`, never taken for an answer.
 */
export type BranchesAt = (
  cwd: FilePath,
  asked: readonly BranchAsked[],
) => Promise<Answer<readonly BranchAt[]>>;

export interface Branches {
  /** What `branch` began with, against `onto`, the branch it started on. */
  readonly sliceStart: (
    cwd: FilePath,
    branch: BranchName,
    onto: BranchName,
  ) => Promise<Answer<BranchStart>>;
  /** What each started slice's branch has, and where that is (slice-059). */
  readonly branchesAt: BranchesAt;
  /**
   * A slice's branch, with one commit adding its plan: its steps made, and handed to what takes them. That's a person, by
   * whatever prints them, unless it's handed what runs them, as `slice start --in` does (slice-044).
   */
  readonly startSlice: (
    cwd: FilePath,
    asked: SliceStartAsked,
    doSteps?: DoSteps,
  ) => Promise<StepsDone>;
}
