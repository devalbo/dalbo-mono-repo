import type { FileText } from "../adapters/ports.ts";
import {
  inboxOfPage,
  indexOfPage,
  messageOfPage,
  type PagePath,
  type PageRow,
  pageSliceOf,
} from "./paths.ts";
import { slicePageQuery, slicesPageQuery } from "./slices.ts";
import { inboxPageQuery, indexPageQuery, messagePageQuery, slikRowsOf } from "./sliks.ts";
import { slicePageText, slicesPageText } from "./templates/slices.ts";
import { inboxPageText, indexPageText, messagePageText } from "./templates/sliks.ts";
import { pagesTouchedBy } from "./touched.ts";

/**
 * The kinds of page dalbo writes (slice-012c, Design 2): each a query function from the rows to
 * its structure, then its template from the structure to the text (R7). The slices' two, and the
 * sliks' three: a message's page, an inbox, and a writer's index to one agent.
 */

/** A slik page rendered from the rows; null for a path that's no slik page, or none the rows make. */
const slikPageText = (page: PagePath, rows: readonly PageRow[]): FileText | null => {
  const message = messageOfPage(page);
  if (message !== undefined) {
    const query = messagePageQuery(slikRowsOf(rows), message.writer, message.n);
    return query === null ? null : messagePageText(query);
  }
  const inbox = inboxOfPage(page);
  if (inbox !== undefined) {
    const query = inboxPageQuery(slikRowsOf(rows), inbox);
    return query === null ? null : inboxPageText(query);
  }
  const index = indexOfPage(page);
  if (index !== undefined) {
    const query = indexPageQuery(slikRowsOf(rows), index.writer, index.to);
    return query === null ? null : indexPageText(query);
  }
  return null;
};

/** A page rendered from the rows; null for a path that's no page, or one no row puts there. */
export const pageText = (page: PagePath, rows: readonly PageRow[]): FileText | null => {
  const slice = pageSliceOf(page);
  if (slice === undefined) return slikPageText(page, rows);
  return slice === null
    ? slicesPageText(slicesPageQuery(rows))
    : slicePageText(slicePageQuery(rows, slice));
};

/** The line every page dalbo renders carries, its generated-file marker: what it's from, and never edited by hand. */
const GENERATED = /^Rendered by dalbo from .+ never edited by hand\./mu;

/**
 * The write check (slice-012c, Design 2; cl-rp1's round 2, 4 and 5, round 3, 7 and 8): dalbo
 * writes a path under the JSON store's root, beside its logs, only if it's a page of one of the
 * five kinds, and the file there is absent or carries the generated line. So a box kept by hand,
 * with no such line, is never written over, and `board.md`, of no kind, never written.
 */
export const mayWrite = (page: PagePath, present: string | null): boolean =>
  (pageSliceOf(page) !== undefined || isSlikPage(page)) &&
  (present === null || GENERATED.test(present));

/** Whether a path is one of the sliks' three kinds of page: a message's, an inbox, or an index (slice-012f, answer 1). */
export const isSlikPage = (page: PagePath): boolean =>
  messageOfPage(page) !== undefined ||
  inboxOfPage(page) !== undefined ||
  indexOfPage(page) !== undefined;

/** The pages a write's `rows` touch, with every row `held` (the write's among them) to name by. */
export const pagesTouched = (
  rows: readonly PageRow[],
  held: readonly PageRow[] = rows,
): readonly PagePath[] => pagesTouchedBy(rows, () => slikRowsOf(held));
