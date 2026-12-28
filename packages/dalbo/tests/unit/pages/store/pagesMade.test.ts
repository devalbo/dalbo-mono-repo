import { describe, expect, it } from "vitest";
import { PAGES } from "#src/pages/pagesMade.ts";
import { pagesTouched } from "#src/pages/kinds.ts";
import { PAGE_ROWS } from "../../../helpers/pages/pageRows.ts";
import { SLIK_ROWS } from "../slikFixture.ts";

/** slice-033b, Design 1: every page made from the rows read once, each as it's made alone. */

const EVERY_ROW = [...PAGE_ROWS, ...SLIK_ROWS];

describe("every page made at once", () => {
  it("is each page the rows touch with a text, by path, the text the same as made alone", () => {
    const alone = pagesTouched(EVERY_ROW)
      .map((page) => ({ page, text: PAGES.of(EVERY_ROW).textOf(page) }))
      .filter(({ text }) => text !== null)
      .toSorted((a, b) => (a.page < b.page ? -1 : 1));
    expect(PAGES.of(EVERY_ROW).made()).toEqual(alone);
    expect(alone.length).toBeLessThan(pagesTouched(EVERY_ROW).length);
  });

  it("is none for no rows", () => {
    expect(PAGES.of([]).made()).toEqual([]);
  });
});
