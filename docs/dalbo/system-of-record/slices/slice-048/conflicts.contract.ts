import { counted, type Inferred, type ShownWords } from "dalbo-brands";
import {
  type BranchName,
  branchNameSchema,
  type Commit,
  commitSchema,
  type FilePath,
  filePathSchema,
  sliceIdSchema,
} from "dalbo-facts";
import { z } from "zod";

/**
 * slice-048: `dalbo view conflicts`, which branches in flight conflict with `main` as it is when it's asked. By
 * cl-rp1, 2026-12-24, cut to `main` alone by cl-albo1 at devalbo's word. In
 * `packages/dalbo/src/commits/`, for whatever else needs it; the words alone are the view's.
 */

/** One slice as shown. A branch that couldn't be tried says so, and is never shown as having no conflict. */
export const conflictRowSchema = z.discriminatedUnion("is", [
  z.strictObject({
    is: z.literal("tried"),
    slice: sliceIdSchema,
    head: commitSchema,
    /** The files git can't merge by itself; none where it merges. */
    conflicts: z.array(filePathSchema),
  }),
  z.strictObject({
    is: z.literal("no-branch-here"),
    slice: sliceIdSchema,
    branch: branchNameSchema,
  }),
  /** Building, with no row of its start, so dalbo knows no branch for it. */
  z.strictObject({ is: z.literal("no-start-kept"), slice: sliceIdSchema }),
]);
export type ConflictRow = Inferred<typeof conflictRowSchema>;

export const conflictsAnswerSchema = z.strictObject({
  main: commitSchema,
  rows: z.array(conflictRowSchema),
});
export type ConflictsAnswer = Inferred<typeof conflictsAnswerSchema>;

/** One slice to try. Null: no row of its start. */
export const sliceToTrySchema = z.strictObject({
  slice: sliceIdSchema,
  branch: branchNameSchema.nullable(),
});
export type SliceToTry = Inferred<typeof sliceToTrySchema>;

/** git, asked by what's wanted. It changes no branch, no index and no file in a folder. */
export interface TriedMerges {
  /** The branch's head here; null when there's no such branch. */
  readonly headOf: (cwd: FilePath, branch: BranchName) => Promise<Commit | null>;
  /**
   * The files that conflict when the two are merged, none when they merge. Both are commits, never names: git ends 1 for
   * a name it doesn't know, as it does for a conflict. Any end but 0, or 1 with a tree printed, is a throw in git's words.
   */
  readonly between: (cwd: FilePath, onto: Commit, head: Commit) => Promise<readonly FilePath[]>;
}

/** Each slice tried on `main`, its commit read once, at the start, so every row is of the same one. No `main` here is a throw. */
export type ConflictsOf = (
  merges: TriedMerges,
  cwd: FilePath,
  slices: readonly SliceToTry[],
) => Promise<ConflictsAnswer>;

/** How many files a row has: what the table shows. */
export const conflictFilesSchema = counted(
  "files of a branch that conflict",
  z.int().nonnegative(),
);

/** The answer in words: the table, then each conflict with its files. */
export type ConflictsPrinted = (answer: ConflictsAnswer) => ShownWords;
