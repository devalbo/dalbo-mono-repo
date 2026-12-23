import { generated } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { pagesMade } from "../../../src/pages/pagesMade.ts";
import { pagesTouched } from "../../../src/pages/kinds.ts";
import { inboxOfPage, indexOfPage, messageOfPage, SLICES_PAGE } from "../../../src/pages/paths.ts";
import { type PagePath } from "../../../src/facts/json/pages/pagesOfRows.ts";
import { madeAlone } from "../../helpers/pages/madeAlone.ts";
import { rowsBySeed } from "../../helpers/pages/rowsBySeed.ts";

/**
 * P-PAGES (slice-033b's contract, case 1): every page made at once is what each is made alone, over rows by seed, some
 * about slices and messages nobody added; by path, in byte order.
 */

const KINDS = {
  "every slice": (page: PagePath) => page === SLICES_PAGE,
  "a slice": (page: PagePath) => page.startsWith("slices/"),
  "a message": (page: PagePath) => messageOfPage(page) !== undefined,
  "an inbox": (page: PagePath) => inboxOfPage(page) !== undefined,
  "an index": (page: PagePath) => indexOfPage(page) !== undefined,
} as const;

describe("P-PAGES: the pages made at once are each as it's made alone (property)", () => {
  it("every page, the same text, in byte order; none made that a row touches and puts nothing on", () => {
    const met = new Map<string, number>();
    let without = 0;
    generated(300, (random) => {
      const rows = rowsBySeed(random);
      const alone = madeAlone(rows);
      expect(pagesMade(rows)).toEqual(alone);
      if (alone.length < pagesTouched(rows, rows).length) without += 1;
      for (const [kind, is] of Object.entries(KINDS)) {
        if (alone.some(({ page }) => is(page))) met.set(kind, (met.get(kind) ?? 0) + 1);
      }
    });
    // Its seeds met each kind of page, and a page touched that nothing is put on.
    expect([...met.keys()].toSorted()).toEqual(Object.keys(KINDS).toSorted());
    expect(without).toBeGreaterThan(0);
  });

  it("no rows, no pages", () => {
    expect(pagesMade([])).toEqual([]);
  });
});
