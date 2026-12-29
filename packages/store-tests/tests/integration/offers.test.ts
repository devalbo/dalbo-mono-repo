import { describe, expect, it } from "vitest";
import { amissIn, OFFERS, OUTLINES } from "#tests/helpers/offers/offers.ts";

/** Which stores a guarantee's scenarios are on is held to what each store offers (slice-062d, Design 4). */

describe("the stores in each guarantee's table", () => {
  it("are those that offer it, and each guarantee in the list has one", () => {
    // Act
    const amiss = amissIn(OUTLINES, OFFERS);

    // Assert
    expect(amiss).toStrictEqual([]);
  });

  it("are named where one that offers it has no row, in each outline it's missing from", () => {
    // Arrange
    const pages = OUTLINES.filter(({ guarantee }) => guarantee === "pages-follow");
    const offers = { ...OFFERS, sqlite: [...OFFERS.sqlite, "pages-follow"] };

    // Act
    const amiss = amissIn(OUTLINES, offers);

    // Assert
    expect(pages).toHaveLength(2);
    expect(amiss).toStrictEqual(
      pages.map(({ feature }) => `${feature}, pages-follow: no row for sqlite, which offers it`),
    );
  });
});

describe("a guarantee that's asked of the wrong stores, or of none", () => {
  it("are named where one has a row and doesn't offer it", () => {
    // Arrange
    const offers = { ...OFFERS, memory: OFFERS.memory.filter((name) => name !== "one-each") };

    // Act
    const amiss = amissIn(OUTLINES, offers);

    // Assert
    expect(amiss).toStrictEqual([
      "every-store.feature, one-each: a row for memory, which doesn't offer it",
    ]);
  });

  it("are named where a guarantee has no outline, and where it's in no list", () => {
    // Arrange
    const outlines = OUTLINES.filter(({ guarantee }) => guarantee !== "held-open");
    const offers = { ...OFFERS, evolu: [...OFFERS.evolu, "never-late"] };

    // Act
    const amiss = amissIn(outlines, offers);

    // Assert
    expect(amiss).toStrictEqual([
      "sqlite offers held-open, and no outline tries it",
      "evolu offers never-late, and no outline tries it",
      "never-late: not in the list",
    ]);
  });
});
