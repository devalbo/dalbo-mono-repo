import type { PageMade, PageRow, PagesOfRows } from "dalbo-store-json";
import {
  isSlikPage,
  mayWrite,
  pagesTouched,
  pageTextFrom,
  type RowsRead,
  rowsRead,
} from "./kinds.ts";
import { mayTouchPages, mayTouchSliks, pagesTouchedBy } from "./touched.ts";

/**
 * Every page the rows make, by path (slice-033b, Design 1): the rows read once and every page made from that, where
 * each page used to read them all again. A page a row touches but puts nothing on is left out.
 */
const madeFrom = (rows: readonly PageRow[], read: RowsRead): readonly PageMade[] =>
  pagesTouchedBy(rows, read.sliks)
    .toSorted((a, b) => (a < b ? -1 : 1))
    .flatMap((page) => {
      const text = pageTextFrom(page, read);
      return text === null ? [] : [{ page, text }];
    });

/** dalbo's pages, as the JSON store is given them (slice-031b). */
export const PAGES: PagesOfRows = {
  mayTouch: mayTouchPages,
  mayTouchFlagged: mayTouchSliks,
  touched: pagesTouched,
  of: (rows) => {
    const read = rowsRead(rows);
    return { textOf: (page) => pageTextFrom(page, read), made: () => madeFrom(rows, read) };
  },
  mayWrite,
  flagged: isSlikPage,
};

/** Every page the rows make, by path: each text the same as `pageText(page, rows)`. */
export const pagesMade = (rows: readonly PageRow[]): readonly PageMade[] => PAGES.of(rows).made();
