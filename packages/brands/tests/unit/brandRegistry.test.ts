import {
  brandNameOf,
  branded,
  defaultBranded,
  brandOfSchema,
  BrandRegistry,
  defaultBrandRegistry,
} from "dalbo-brands";
import { describe, expect, it } from "vitest";
import { z } from "zod";

/** Brand names, one namespace per registry; the app's is global (brandRegistry.ts). */

describe("a brand registry", () => {
  it("keeps each brand it defines, with its schema, in order", () => {
    // Arrange
    const registry = new BrandRegistry();

    // Act
    const letters = branded("Letters", z.string().regex(/^[a-z]+$/u), registry).schema();
    const count = branded("Count", z.number().int().nonnegative(), registry).schema();

    // Assert
    expect(registry.schemaOf(brandNameOf("Letters"))).toBe(letters);
    expect([...registry.schemas().keys()]).toStrictEqual(["Letters", "Count"]);
    expect(registry.schemas().get(brandNameOf("Count"))).toBe(count);
    expect(registry.schemaOf(brandNameOf("Nothing"))).toBeUndefined();
  });

  it("brands for tooling: the name in Zod's registry, the schema still plain", () => {
    // Act
    const schema = branded("Letters", z.string(), new BrandRegistry()).schema();

    // Assert
    expect(brandOfSchema(schema)).toBe("Letters");
    expect(schema).toBeInstanceOf(z.ZodString);
  });

  it("allows a name defined the same way again, and keeps the first", () => {
    // Arrange
    const registry = new BrandRegistry();
    const first = branded("Letters", z.string().regex(/^[a-z]+$/u), registry).schema();

    // Act
    const again = branded(
      "Letters",
      z.string().regex(/^[a-z]+$/u, "another message"),
      registry,
    ).schema();

    // Assert
    expect(brandOfSchema(again)).toBe("Letters");
    expect(again.safeParse("abc").success).toBe(true);
    expect(registry.schemaOf(brandNameOf("Letters"))).toBe(first);
  });
});

describe("a brand registry, a name defined twice", () => {
  it("refuses a name defined differently", () => {
    // Arrange
    const registry = new BrandRegistry();
    branded("Letters", z.string().regex(/^[a-z]+$/u), registry).schema();

    // Act, Assert
    expect(() => branded("Letters", z.string().regex(/^[A-Z]+$/u), registry).schema()).toThrow(
      /brand Letters is already defined/u,
    );
    expect(() => branded("Letters", z.number(), registry).schema()).toThrow(/one namespace/u);
  });

  it("lets two registries define one name differently", () => {
    // Arrange
    const one = new BrandRegistry();
    const other = new BrandRegistry();

    // Act
    const lower = branded("Code", z.string().regex(/^[a-z]+$/u), one).schema();
    const upper = branded("Code", z.string().regex(/^[A-Z]+$/u), other).schema();

    // Assert
    expect(lower.safeParse("abc").success).toBe(true);
    expect(upper.safeParse("abc").success).toBe(false);
  });
});

describe("the app's registry", () => {
  it("is where defaultBranded defines, unless branded is given another", () => {
    // Act
    const schema = defaultBranded("RegistryTestBrand", z.string().regex(/^r$/u)).schema();

    // Assert
    expect(defaultBrandRegistry.schemaOf(brandNameOf("RegistryTestBrand"))).toBe(schema);

    // Arrange
    const registry = new BrandRegistry();

    // Act
    const elsewhere = branded("RegistryTestElsewhere", z.string(), registry).schema();

    // Assert
    expect(registry.schemaOf(brandNameOf("RegistryTestElsewhere"))).toBe(elsewhere);
    expect(defaultBrandRegistry.schemaOf(brandNameOf("RegistryTestElsewhere"))).toBeUndefined();
  });

  it("refuses an app brand name defined differently", () => {
    // Arrange
    defaultBranded("RegistryTestClash", z.string().regex(/^a$/u)).schema();

    // Act, Assert
    expect(() => defaultBranded("RegistryTestClash", z.string().regex(/^b$/u)).schema()).toThrow(
      /one namespace/u,
    );
  });

  it("names every app brand once, each a different schema", () => {
    // Act
    const schemas = [...defaultBrandRegistry.schemas().values()];

    // Assert
    expect(schemas.length).toBeGreaterThan(0);
    expect(new Set(schemas).size).toBe(schemas.length);
  });
});

describe("a brand registry, a schema with no JSON Schema", () => {
  it("defines a brand whose schema JSON Schema has no words for", () => {
    // Arrange
    const registry = new BrandRegistry();

    // Act
    const day = branded("Day", z.date(), registry).schema();

    // Assert
    expect(registry.schemaOf(brandNameOf("Day"))).toBe(day);
  });
});
