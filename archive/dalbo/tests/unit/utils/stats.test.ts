import { describe, expect, it } from "vitest";
import { quantile } from "../../../src/utils/stats.ts";

describe("quantile", () => {
  it("has no value for no values", () => {
    expect(quantile([], 0.5)).toBeUndefined();
  });

  it("takes the nearest rank, from unsorted input", () => {
    expect(quantile([30, 10, 20], 0.5)).toBe(20);
    expect(quantile([1, 2, 3, 4], 0.5)).toBe(2);
    expect(quantile([5], 0.95)).toBe(5);
    expect(
      quantile(
        Array.from({ length: 20 }, (_, i) => i + 1),
        0.95,
      ),
    ).toBe(19);
  });

  it("clamps the ends", () => {
    expect(quantile([3, 1, 2], 0)).toBe(1);
    expect(quantile([3, 1, 2], 1)).toBe(3);
  });
});
