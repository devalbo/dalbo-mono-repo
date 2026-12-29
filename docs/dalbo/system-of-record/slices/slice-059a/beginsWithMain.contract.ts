import type { Inferred } from "dalbo-brands";
import { type BranchName, commitSchema, type FilePath, filePathSchema } from "dalbo-facts";
import { z } from "zod";

/**
 * slice-059a: a slice begins with today's `main` in its branch. By cl-vk7, 2026-12-29. In `packages/dalbo/src/adapters/git/`, or, once slice-066 has
 * landed, beside what makes a branch in its interfaces. `main` is this repo's own branch as it is here: nothing is fetched.
 */

/** Where a slice's branch would begin, by the branch it starts on and `main`. Asking changes nothing. */
export const beginsAtSchema = z.discriminatedUnion("is", [
  /** All of the one is in the other already, so it begins at a commit there is: `main`'s own where the parent has landed, the parent's where that has all of `main`. */
  z.strictObject({ is: z.literal("there"), commit: commitSchema }),
  /** Each has what the other hasn't, and they merge: it begins at a merge of the two, still to be made. */
  z.strictObject({ is: z.literal("to-merge"), onto: commitSchema, main: commitSchema }),
  /** They don't merge: the start is refused, and these are the files. */
  z.strictObject({ is: z.literal("in-conflict"), files: z.array(filePathSchema).min(1) }),
]);
export type BeginsAt = Inferred<typeof beginsAtSchema>;
export type ToMerge = Extract<BeginsAt, { readonly is: "to-merge" }>;

export interface BeginsWithMain {
  readonly beginsAt: (cwd: FilePath, onto: BranchName) => Promise<BeginsAt>;
  /**
   * The merge, made as one commit with no folder and no branch touched: `onto` its first parent, `main` its second, and `merge: main` its words. It's whole or it isn't there. One that nothing
   * comes to use is an object git takes away in its own time.
   */
  readonly merged: (cwd: FilePath, of: ToMerge) => Promise<Inferred<typeof commitSchema>>;
}
