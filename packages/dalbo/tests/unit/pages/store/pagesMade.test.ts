import { describe, expect, it } from "vitest";
import { PAGES } from "#src/pages/pagesMade.ts";
import { pagesTouched } from "#src/pages/kinds.ts";
import { PAGE_ROWS } from "#tests/helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "#tests/unit/pages/slikFixture.ts";
import type { PageMade } from "dalbo-store-interface";

/** slice-033b, Design 1: every page made from the rows read once, each as it's made alone. */

const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];

const byPath = (a: Pick<PageMade, "page">, b: Pick<PageMade, "page">) => (a.page < b.page ? -1 : 1);

describe("every page made at once", () => {
  it("is each page the rows touch with a text, by path, the text the same as made alone", () => {
    // Arrange
    const alone = pagesTouched(EVERY_ROW, EVERY_ROW)
      .map((page) => ({ page, text: PAGES.of(EVERY_ROW).textOf(page) }))
      .filter(({ text }) => text !== null)
      .toSorted(byPath);

    // Act, Assert
    expect(PAGES.of(EVERY_ROW).made()).toStrictEqual(alone);
    expect(alone.length).toBeLessThan(pagesTouched(EVERY_ROW, EVERY_ROW).length);
  });

  it("is none for no rows", () => {
    // Act, Assert
    expect(PAGES.of([]).made()).toStrictEqual([]);
  });
});
