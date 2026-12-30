import { generated } from "dalbo-vitest-preset";
import { describe, expect, it } from "vitest";
import { PAGES } from "#src/pages/pagesMade.ts";
import { pagesTouched } from "#src/pages/kinds.ts";
import { inboxOfPage, indexOfPage, messageOfPage, SLICES_PAGE } from "#src/pages/paths.ts";
import type { PagePath } from "dalbo-store-interface";
import { madeAlone } from "#tests/helpers/pages/madeAlone.ts";
import { rowsBySeed } from "#tests/helpers/pages/rowsBySeed.ts";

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
};
const EVERY_KIND: readonly (keyof typeof KINDS)[] = [
  "every slice",
  "a slice",
  "a message",
  "an inbox",
  "an index",
];

const kindsOf = (alone: ReturnType<typeof madeAlone>) =>
  EVERY_KIND.filter((kind) => alone.some(({ page }) => KINDS[kind](page)));

describe("P-PAGES: the pages made at once are each as it's made alone (property)", () => {
  it("every page, the same text, in byte order; none made that a row touches and puts nothing on", () => {
    // Arrange
    const met = new Set<keyof typeof KINDS>();
    const without: boolean[] = [];

    // Act, Assert
    generated(300, (random) => {
      const rows = rowsBySeed(random);
      const alone = madeAlone(rows);
      expect(PAGES.of(rows).made()).toStrictEqual(alone);
      without.push(alone.length < pagesTouched(rows, rows).length);
      for (const kind of kindsOf(alone)) met.add(kind);
    });
    // Its seeds met each kind of page, and a page touched that nothing is put on.
    expect([...met].toSorted()).toStrictEqual([...EVERY_KIND].toSorted());
    expect(without).toContain(true);
  });

  it("no rows, no pages", () => {
    // Act, Assert
    expect(PAGES.of([]).made()).toStrictEqual([]);
  });
});
