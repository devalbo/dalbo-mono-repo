import { describe, expect, expectTypeOf, it } from "vitest";
import { z } from "zod";
import { defaultBranded, familyBranded } from "dalbo-brands";
import type { Branded, Inferred } from "dalbo-brands";

/**
 * Brands told apart by the compiler: each `not.toExtend` fails the typecheck if a brand ever
 * stops discriminating, so the compiler is the assertion. Made with zod's own `.brand<B>()` type
 * and no cast (brand.ts, `BrandedSchema`), a brand must still be one only by being parsed.
 */
const lowerSchema = defaultBranded("TypeTestLower", z.string().regex(/^[a-z]+$/u)).schema();
const upperSchema = defaultBranded("TypeTestUpper", z.string().regex(/^[A-Z]+$/u)).schema();
type Lower = Inferred<typeof lowerSchema>;
type Upper = Inferred<typeof upperSchema>;

const takesLower = (lower: Lower): Lower => lower;

describe("brands, to the compiler", () => {
  it("parses into the brand, and only a parse makes one", () => {
    // Act
    const lower = lowerSchema.parse("abc");

    // Assert
    expectTypeOf(lower).toEqualTypeOf<Branded<z.output<z.ZodString>, "TypeTestLower">>();
    expect(takesLower(lower)).toBe("abc");
    // A plain string isn't a brand until it's parsed.
    expectTypeOf("abc").not.toExtend<Lower>();
  });

  it("keeps one brand from standing for another", () => {
    // Arrange
    const upper: Upper = upperSchema.parse("ABC");

    // Act, Assert
    expectTypeOf(upper).not.toExtend<Lower>();
    expect(upper).toBe("ABC");
  });

  it("keeps the schema's own methods, its output still branded", () => {
    // Arrange
    const optional = lowerSchema.optional();

    // Act, Assert
    expectTypeOf(optional.parse("abc")).toEqualTypeOf<Lower | undefined>();
    expect(lowerSchema.min(2).safeParse("a").success).toBe(false);
  });

  it("brands a family's values the same way", () => {
    // Arrange
    const refusalSchema = familyBranded("TypeTestRefusal", z.object({ code: z.literal("full") }));

    // Act
    const refusal = refusalSchema.parse({ code: "full" });

    // Assert
    expectTypeOf(refusal).toExtend<z.core.$brand<"TypeTestRefusal">>();
    // A plain object isn't one of the family until it's parsed.
    expectTypeOf<{ readonly code: "full" }>().not.toExtend<Inferred<typeof refusalSchema>>();
    expect(refusal.code).toBe("full");
  });
});
