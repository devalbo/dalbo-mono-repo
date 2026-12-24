import type { Inferred, ShownWords } from "dalbo-brands";
import { type FilePath, filePathSchema, type SliceId, sliceIdSchema } from "dalbo-facts";
import { z } from "zod";
import { conflictsAnswerSchema, type SliceToTry, type TriedMerges } from "../conflicts.contract.ts";

/**
 * slice-048a: `dalbo view conflicts` tries the branches on each other too. By cl-albo1, 2026-12-24, the third version. In
 * `packages/dalbo/src/commits/pairs/`, below slice-048's code, whose answer it adds to: nothing there changes, and no row of the store's is new.
 * **Nothing found is ever left out,** here or in what's shown: the versions that left out what was said elsewhere hid a conflict twice.
 */

/** What a pair came to: every file, none where they merge. The first started first. */
export const pairTriedSchema = z.strictObject({
  slices: z.tuple([sliceIdSchema, sliceIdSchema]),
  files: z.array(filePathSchema),
});
export type PairTried = Inferred<typeof pairTriedSchema>;

/**
 * Everything the tries found, and nothing of how it's shown. **This is what other code takes:** the view is one reader of it, and what
 * works out an order to merge in is to be another (devalbo, 2026-12-24: "the logic from the merge conflict detector can be used as is in
 * a merge order figurer outer/optimizer in future slices").
 */
export const mergesTriedSchema = conflictsAnswerSchema.extend({
  /** Every pair that has two heads, those that merge among them. */
  tried: z.array(pairTriedSchema),
});
export type MergesTried = Inferred<typeof mergesTriedSchema>;
export type MergesTriedOf = (
  merges: TriedMerges,
  cwd: FilePath,
  slices: readonly SliceToTry[],
) => Promise<MergesTried>;

/** One conflict there is: a slice with `main`, or two slices with each other. */
export const conflictBetweenSchema = z.discriminatedUnion("is", [
  z.strictObject({ is: z.literal("with-main"), slice: sliceIdSchema }),
  z.strictObject({
    is: z.literal("with-each-other"),
    slices: z.tuple([sliceIdSchema, sliceIdSchema]),
    /** Whose to mend, were they landed in the order typed: the later of the two. Null where no order was typed. */
    mendedBy: sliceIdSchema.nullable(),
  }),
]);
export type ConflictBetween = Inferred<typeof conflictBetweenSchema>;

/** Files that conflict in just the same places, said once with all of those places. */
export const filesTogetherSchema = z.strictObject({
  files: z.array(filePathSchema).min(1),
  between: z.array(conflictBetweenSchema).min(1),
});
export type FilesTogether = Inferred<typeof filesTogetherSchema>;

/**
 * Turned round, from places with files to files with places. Each file that conflicts anywhere is in one group, and that group has every
 * place it does: so what's said once is the file, and no conflict can be missing. The most files first, then by the first file's name.
 */
export type FilesGrouped = (
  found: MergesTried,
  order: readonly SliceId[] | null,
) => readonly FilesTogether[];

/** The table and the groups, in words. */
export type MergesTriedPrinted = (
  found: MergesTried,
  groups: readonly FilesTogether[],
) => ShownWords;
