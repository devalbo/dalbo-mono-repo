import type { PageMade, PagePath, PageRow } from "../../../src/facts/json/pages/pagesOfRows.ts";
import { pagesTouched, pageText } from "../../../src/pages/kinds.ts";

/** Every page `rows` make, each made alone, by path in byte order: what those made at once are held to (slice-033b). */

const bytes = (one: PagePath, other: PagePath): number =>
  Buffer.compare(Buffer.from(one), Buffer.from(other));

export const madeAlone = (rows: readonly PageRow[]): readonly PageMade[] =>
  pagesTouched(rows, rows)
    .flatMap((page) => {
      const text = pageText(page, rows);
      return text === null ? [] : [{ page, text }];
    })
    .toSorted((one, other) => bytes(one.page, other.page));
