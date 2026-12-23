import type { FileText } from "../facts/basics/paths.ts";
import { inboxOfPage, indexOfPage, messageOfPage, pageSliceOf } from "./paths.ts";
import { type PagePath, type PageRow } from "../facts/json/pages/pagesOfRows.ts";
import { slicePageQuery, type SliceRows, sliceRowsOf, slicesPageQuery } from "./slices.ts";
import {
  inboxPageQuery,
  indexPageQuery,
  messagePageQuery,
  type SlikRows,
  slikRowsOf,
} from "./sliks.ts";
import { slicePageText, slicesPageText } from "./templates/slices.ts";
import { inboxPageText, indexPageText, messagePageText } from "./templates/sliks.ts";
import { pagesTouchedBy } from "./touched.ts";

/**
 * The kinds of page dalbo writes (slice-012c, Design 2): each a query function from the rows to
 * its structure, then its template from the structure to the text (R7). The slices' two, and the
 * sliks' three: a message's page, an inbox, and a writer's index to one agent.
 */

/** Rows as the pages read them, each kind's the first time a page asks, and then once (slice-033b). */
export interface RowsRead {
  readonly slices: () => SliceRows;
  readonly sliks: () => SlikRows;
}

/** `make`'s answer, made the first time it's asked for and kept. */
const once = <T>(make: () => T): (() => T) => {
  let made: { readonly answer: T } | null = null;
  return () => {
    made ??= { answer: make() };
    return made.answer;
  };
};

export const rowsRead = (rows: readonly PageRow[]): RowsRead => ({
  slices: once(() => sliceRowsOf(rows)),
  sliks: once(() => slikRowsOf(rows)),
});

/** A slik page rendered from the rows; null for a path that's no slik page, or none the rows make. */
const slikPageText = (page: PagePath, { sliks }: RowsRead): FileText | null => {
  const message = messageOfPage(page);
  if (message !== undefined) {
    const query = messagePageQuery(sliks(), message.writer, message.n);
    return query === null ? null : messagePageText(query);
  }
  const inbox = inboxOfPage(page);
  if (inbox !== undefined) {
    const query = inboxPageQuery(sliks(), inbox);
    return query === null ? null : inboxPageText(query);
  }
  const index = indexOfPage(page);
  if (index !== undefined) {
    const query = indexPageQuery(sliks(), index.writer, index.to);
    return query === null ? null : indexPageText(query);
  }
  return null;
};

/** A page rendered from rows read already; null for a path that's no page, or one no row puts there. */
export const pageTextFrom = (page: PagePath, read: RowsRead): FileText | null => {
  const slice = pageSliceOf(page);
  if (slice === undefined) return slikPageText(page, read);
  return slice === null
    ? slicesPageText(slicesPageQuery(read.slices()))
    : slicePageText(slicePageQuery(read.slices(), slice));
};

/** One page rendered from the rows, as `pageTextFrom`: for more than one, read the rows once. */
export const pageText = (page: PagePath, rows: readonly PageRow[]): FileText | null =>
  pageTextFrom(page, rowsRead(rows));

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
