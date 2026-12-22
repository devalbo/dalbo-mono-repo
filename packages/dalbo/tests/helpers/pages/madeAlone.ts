import type { PageMade } from "../../../src/commits/checkpoint.contract.ts";
import { pagesTouched, pageText } from "../../../src/pages/kinds.ts";
import type { PagePath, PageRow } from "../../../src/pages/paths.ts";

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
