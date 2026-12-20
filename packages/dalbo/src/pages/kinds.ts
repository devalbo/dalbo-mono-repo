import type { FileText } from "../adapters/ports.ts";
import {
  type PagePath,
  type PageRow,
  pageSliceOf,
  SLICES_PAGE,
  slicePageOf,
  sliceOf,
} from "./paths.ts";
import { slicePageQuery, slicesPageQuery } from "./slices.ts";
import { slicePageText, slicesPageText } from "./templates/slices.ts";

/**
 * The kinds of page dalbo writes (slice-012c, Design 2): each a query function from the rows to
 * its structure, then its template from the structure to the text (R7). The slices' two now; the
 * sliks' three come in part 6.
 */

/** A page rendered from the rows; null for a path that's no page. */
export const pageText = (page: PagePath, rows: readonly PageRow[]): FileText | null => {
  const slice = pageSliceOf(page);
  if (slice === undefined) return null;
  return slice === null
    ? slicesPageText(slicesPageQuery(rows))
    : slicePageText(slicePageQuery(rows, slice));
};

/** The pages a write's rows touch: each slice's, and `slices.md` with any. */
export const pagesTouched = (rows: readonly PageRow[]): readonly PagePath[] => {
  const pages = rows.flatMap((row) => {
    const slice = sliceOf(row);
    return slice === null ? [] : [slicePageOf(slice)];
  });
  return pages.length === 0 ? [] : [...new Set(pages), SLICES_PAGE];
};
