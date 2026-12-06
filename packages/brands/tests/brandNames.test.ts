import { branded, brandNameOf, brandOfSchema, BrandRegistry } from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/** A brand's name (brandRegistry.ts, slice-206): checked once, wherever it comes from. */

describe("a brand's name", () => {
  it.each([
    "Digest",
    "BrandedNumber:Milliseconds",
    "PrefixKeyId:player:SeatNumberKey",
    "GameStrategyName:coin-race",
    "PrefixKeyId:id.test:UuidKey",
  ])("takes %s", (name) => {
    // Act, Assert
    expect(brandNameOf(name)).toBe(name);
  });

  it.each([
    "",
    "digest",
    "Digest:",
    "Two Words",
    "GameStrategyName:Coin_race",
    "Family:-x",
    "Family:x.",
  ])("refuses %j", (name) => {
    // Act, Assert
    expect(() => brandNameOf(name)).toThrow("isn't a brand's name");
  });

  it("is refused when a brand's defined, so a bad name fails where it's written", () => {
    // Act, Assert
    expect(() => branded("not a name", z.string(), new BrandRegistry())).toThrow(
      "isn't a brand's name",
    );
  });

  it("is none for a schema whose registry entry holds something else under brand", () => {
    // Arrange
    const schema = z.enum(["only"]).meta({ brand: "lower case" });

    // Act, Assert
    expect(brandOfSchema(schema)).toBeUndefined();
  });
});
