import type { PagesMade } from "../../../commits/checkpoint.contract.ts";
import { pageTextFrom, rowsRead } from "../../../pages/kinds.ts";
import { pagesTouchedBy } from "../../../pages/touched.ts";

/**
 * Every page the rows make, by path (slice-033b, Design 1): the rows read once and every page made from that, where
 * each page used to read them all again. A page a row touches but puts nothing on is left out.
 */
export const pagesMade: PagesMade = (rows) => {
  const read = rowsRead(rows);
  return pagesTouchedBy(rows, read.sliks)
    .toSorted((a, b) => (a < b ? -1 : 1))
    .flatMap((page) => {
      const text = pageTextFrom(page, read);
      return text === null ? [] : [{ page, text }];
    });
};
