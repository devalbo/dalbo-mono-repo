import {
  brandOfSchema,
  branded,
  brandsOf,
  BrandRegistry,
  defaultBranded,
  sharedBrandsOf,
} from "dalbo-brands";
import { expect, describe, it } from "vitest";
import { z } from "zod";

/**
 * Checking brands at runtime (brandChecks.ts): a schema's brand, and which brands of a registry a
 * value, or two, could be.
 */

/** A brand of the app's registry: a fruit, a word and a number. */
const fruitSchema = defaultBranded("BrandsTestFruit", z.string().regex(/^fruit\d+$/u)).schema();

describe("a schema's brand", () => {
  it("is the name it was branded with; a plain schema, or one with a brand that isn't a name, has none", () => {
    // Arrange
    const oddlyTagged = z.boolean().meta({ brand: 7 });

    // Act, Assert
    expect(brandOfSchema(fruitSchema)).toBe("BrandsTestFruit");
    expect(brandOfSchema(z.boolean())).toBeUndefined();
    expect(brandOfSchema(oddlyTagged)).toBeUndefined();
  });
});

/** A registry of two brands: three-letter codes, and any lowercase word. */
const codesAndWords = (): BrandRegistry => {
  const registry = new BrandRegistry();
  branded("Code", z.string().regex(/^[a-z]{3}$/u), registry).schema();
  branded("Word", z.string().regex(/^[a-z]+$/u), registry).schema();
  return registry;
};

describe("the brands a value could be", () => {
  it("are every brand whose schema accepts it, in the order defined", () => {
    // Arrange
    const registry = codesAndWords();

    // Act, Assert
    expect(brandsOf("abc", registry)).toStrictEqual(["Code", "Word"]);
    expect(brandsOf("abcd", registry)).toStrictEqual(["Word"]);
    expect(brandsOf("ABC", registry)).toStrictEqual([]);
  });

  it("two values share the brands both could be", () => {
    // Arrange
    const registry = codesAndWords();

    // Act, Assert
    expect(sharedBrandsOf("abc", "xyz", registry)).toStrictEqual(["Code", "Word"]);
    expect(sharedBrandsOf("abc", "abcd", registry)).toStrictEqual(["Word"]);
    expect(sharedBrandsOf("abc", "ABC", registry)).toStrictEqual([]);
  });
});
