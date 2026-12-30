import { describe, expect, it } from "vitest";
import { z } from "zod";
import { counted, freeText } from "dalbo-brands";
import { fieldKindOf, fieldKindsOf, valueAs } from "#src/fieldKinds.ts";
import { KINDS } from "#src/kinds/all.ts";
import { fieldNameSchema } from "#src/schema.ts";

/** A field of words. */
const WORDS = freeText("words");

describe("a field's kind (slice-003a2a)", () => {
  it("is read from its schema: text, an enum, a whole number, yes or no, each nullable or not", () => {
    // Act, Assert
    expect([z.literal("a"), WORDS].map((field) => fieldKindOf(field))).toStrictEqual([
      { type: "string", nullable: false },
      { type: "string", brand: "FreeText", nullable: false },
    ]);
    expect(fieldKindOf(z.enum(["a", "b"]).nullable())).toStrictEqual({
      type: "string",
      enum: ["a", "b"],
      nullable: true,
    });
    expect(fieldKindOf(counted("from one", z.number().int().min(1)))).toMatchObject({
      type: "integer",
      minimum: 1,
      nullable: false,
    });
    expect([z.boolean(), z.boolean().nullable()].map((field) => fieldKindOf(field))).toStrictEqual([
      { type: "boolean", nullable: false },
      { type: "boolean", nullable: true },
    ]);
    expect(() => fieldKindOf(counted("any number", z.number()))).toThrow(z.ZodError);
  });
});

describe("a kind's fields, each with its kind (slice-003a2a)", () => {
  it("is read for each of a kind's fields, a branded one as its kind", () => {
    // Act
    const kinds = fieldKindsOf(KINDS.runEnded);

    // Assert
    expect(kinds.get(fieldNameSchema.parse("durationMs"))).toMatchObject({
      type: "integer",
      minimum: 0,
      nullable: false,
    });
    expect(kinds.get(fieldNameSchema.parse("savedByCacheMs"))).toMatchObject({
      type: "integer",
      nullable: true,
    });

    // Act, Assert
    expect(fieldKindsOf(KINDS.runStarted).get(fieldNameSchema.parse("cacheIgnored"))).toStrictEqual(
      {
        type: "boolean",
        nullable: false,
      },
    );
  });

  it("is worked out once a schema, since every row Evolu gives asks", () => {
    // Arrange
    const first = fieldKindsOf(KINDS.runEnded);

    // Act
    const again = fieldKindsOf(KINDS.runEnded);
    const other = fieldKindsOf(KINDS.runStarted);

    // Assert
    expect(again).toBe(first);
    expect(other).not.toBe(first);
  });
});

describe("a CSV cell read as its field's kind (slice-003a2a)", () => {
  it("reads a CSV cell as its field's kind, else as the text it is, for the schema to refuse", () => {
    // Arrange
    const count = fieldKindOf(counted("whole", z.number().int()));
    const seen = fieldKindOf(z.boolean());

    // Act, Assert
    expect(["0", "12", "-3"].map((text) => valueAs(count, text))).toStrictEqual([0, 12, -3]);
    expect(["01", "1.5", "ten", ""].map((text) => valueAs(count, text))).toStrictEqual([
      "01",
      "1.5",
      "ten",
      "",
    ]);
    expect(["true", "false", "1"].map((text) => valueAs(seen, text))).toStrictEqual([
      true,
      false,
      "1",
    ]);
    expect([valueAs(fieldKindOf(WORDS), "12"), valueAs(undefined, "12")]).toStrictEqual([
      "12",
      "12",
    ]);
    expect(valueAs(count, null)).toBeNull();
  });
});
