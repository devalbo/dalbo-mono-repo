import type { PageMade, PagePath, PageRow } from "dalbo-store-interface";
import { pagesTouched } from "#src/pages/kinds.ts";
import { PAGES } from "#src/pages/pagesMade.ts";

/** Every page `rows` make, each made alone, by path in byte order: what those made at once are held to (slice-033b). */

const bytes = (one: PagePath, other: PagePath) =>
  Buffer.compare(Buffer.from(one), Buffer.from(other));

export const madeAlone = (rows: readonly PageRow[]): readonly PageMade[] =>
  pagesTouched(rows, rows)
    .flatMap((page) => {
      const text = PAGES.of(rows).textOf(page);
      return text === null ? [] : [{ page, text }];
    })
    .toSorted((one, other) => bytes(one.page, other.page));
