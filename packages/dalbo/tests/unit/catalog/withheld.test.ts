import { describe, expect, it } from "vitest";
import { CATALOG } from "../../../src/catalog/catalog.ts";

/**
 * The options whose values are withheld, pinned apart from the catalog (slice-016a's landing review,
 * cl-rp1's 1): the catalog is the only place a mark is written, and the code reads it, so a test
 * comparing the two can't see a withheld option made safe. This list is changed only with devalbo's
 * word: loosening fails here until it's approved; tightening fails too, and is approved the same way.
 */
const WITHHELD_APPROVED = [{ word: "--relay", secret: "a relay address" }];

describe("the withheld options, as approved (slice-016a, R2)", () => {
  it("are exactly the approved list, each with its kind of secret", () => {
    // Act
    const withheld = CATALOG.options
      .filter(({ mark }) => mark === "withheld")
      .map(({ word, secret }) => ({ word, secret }));

    // Assert
    expect(withheld).toEqual(WITHHELD_APPROVED);
  });
});
