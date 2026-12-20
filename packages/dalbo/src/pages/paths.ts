import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import { sliceFolderOf } from "../facts/json/logs.ts";
import { type SliceId, sliceIdSchema } from "../facts/kinds/brands.ts";

/**
 * The pages' paths, both ways (slice-003a3, Design 7; slice-012c, Design 2): from a page's params to
 * its path, and from a path back to its params, taken only if they build the same path again.
 */

/** A page's path from the JSON store's root: `slices.md`, or `slices/<slice>/slice.md`. */
export const pagePathSchema = defaultBranded("PagePath", z.string().min(1)).schema();
export type PagePath = Inferred<typeof pagePathSchema>;

export const SLICES_PAGE = pagePathSchema.parse("slices.md");

/** A row as a log holds it: its kind, id and author among its fields. */
export type PageRow = Readonly<Record<string, unknown>>;

/** A slice's own page: a purpose subslice's is its slice's, whose folder its rows are in. */
export const ownerOf = sliceFolderOf;

/** A slice's page, in its folder beside its logs' (Design 7). */
export const slicePageOf = (slice: SliceId): PagePath =>
  pagePathSchema.parse(`slices/${ownerOf(slice)}/slice.md`);

/** The slice a page is, or `slices.md`'s null; undefined for a path that's no page. */
export const pageSliceOf = (page: PagePath): SliceId | null | undefined => {
  if (page === SLICES_PAGE) return null;
  const slice = sliceIdSchema.safeParse(/^slices\/([^/]+)\/slice\.md$/u.exec(page)?.[1]);
  return slice.success && slicePageOf(slice.data) === page ? slice.data : undefined;
};

/** A row's slice, when it's about one. */
export const sliceOf = (row: PageRow): SliceId | null => {
  const slice = sliceIdSchema.safeParse(row.sliceId);
  return slice.success ? slice.data : null;
};
