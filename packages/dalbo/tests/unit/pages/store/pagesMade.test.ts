import { describe, expect, it } from "vitest";
import { pagesMade } from "../../../../src/pages/pagesMade.ts";
import { pagesTouched, pageText } from "../../../../src/pages/kinds.ts";
import { PAGE_ROWS } from "../../../helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "../slikFixture.ts";
import type { PageMade } from "dalbo-store-json";

/** slice-033b, Design 1: every page made from the rows read once, each as `pageText` makes it alone. */

const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];

const byPath = (a: Pick<PageMade, "page">, b: Pick<PageMade, "page">) => (a.page < b.page ? -1 : 1);

describe("every page made at once", () => {
  it("is each page the rows touch with a text, by path, the text the same as made alone", () => {
    // Arrange
    const alone = pagesTouched(EVERY_ROW)
      .map((page) => ({ page, text: pageText(page, EVERY_ROW) }))
      .filter(({ text }) => text !== null)
      .toSorted(byPath);

    // Act, Assert
    expect(pagesMade(EVERY_ROW)).toEqual(alone);
    expect(alone.length).toBeLessThan(pagesTouched(EVERY_ROW).length);
  });

  it("is none for no rows", () => {
    // Act, Assert
    expect(pagesMade([])).toEqual([]);
  });
});
