import { counted, defaultBranded, type Inferred, isBrandName, type ShownWords } from "dalbo-brands";
import { type FileText, repoPathSchema } from "dalbo-limits";
import { z } from "zod";

/**
 * slice-047c: `brand-names`, each brand's name defined in one file. By cl-albo1, 2026-12-24. Pure, over the syntax
 * tree of the packages' files, so a comment or a string is never one; in `packages/lint/src/repo/`, beside slice-023e1's.
 */

/** A name given to `defaultBranded`, as it's written there: by `packages/brands`' own rule, so any it takes is read here (cl-rv1/662#2). */
export const brandNameWrittenSchema = defaultBranded(
  "BrandNameWritten",
  z.string().refine((written) => isBrandName(written), { error: "a brand's name" }),
).schema();
export type BrandNameWritten = Inferred<typeof brandNameWrittenSchema>;

/** Where a name is defined. */
export const brandPlaceSchema = z.strictObject({
  file: repoPathSchema,
  line: counted("a line in a file, from 1", z.int().positive()),
});
export type BrandPlace = Inferred<typeof brandPlaceSchema>;

/** One definition found: `defaultBranded("<Name>", …)`, a call in the file's syntax tree. */
export const brandFoundSchema = z.strictObject({
  name: brandNameWrittenSchema,
  at: brandPlaceSchema,
});
export type BrandFound = Inferred<typeof brandFoundSchema>;

/**
 * What a file defines: each name; and in `unnamed`, each `defaultBranded(` whose name isn't written out there, as a helper's
 * variable, since the call can't say what it is.
 */
export interface BrandsRead {
  readonly found: readonly BrandFound[];
  readonly unnamed: readonly BrandPlace[];
}
/** Null where the file doesn't parse, as `closedSetListsIn` gives: it stops the check, naming the file, and is never a file with no names (cl-vk7/541). */
export type BrandsIn = (file: Inferred<typeof repoPathSchema>, text: FileText) => BrandsRead | null;

/**
 * A name defined in two files or more, with every place. Twice in one file isn't: loading that file fails by itself, and the
 * registry's own test does it on purpose.
 */
export const brandTwiceSchema = z
  .strictObject({ name: brandNameWrittenSchema, places: z.array(brandPlaceSchema).min(2) })
  .refine(({ places }) => new Set(places.map(({ file }) => file)).size > 1, {
    error: "two files or more",
  });
export type BrandTwice = Inferred<typeof brandTwiceSchema>;

/** By name, and each one's places by file and line. */
export type BrandsTwice = (found: readonly BrandFound[]) => readonly BrandTwice[];

/**
 * Passed where no name is in two files and none is unnamed, saying how many names there are. Otherwise a line each:
 * `✗ FileText is defined in packages/facts/src/basics/paths.ts:11 and packages/…:47`, or
 * `✗ packages/facts/src/kinds/brands.ts:17 gives a brand's name as a variable: write it out there`.
 */
export type BrandNamesSaid = (
  twice: readonly BrandTwice[],
  read: BrandsRead,
) => { readonly passed: boolean; readonly lines: readonly ShownWords[] };
