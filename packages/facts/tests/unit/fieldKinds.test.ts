import { describe, expect, it } from "vitest";
import { z } from "zod";
import { fieldKindOf, fieldKindsOf, valueAs } from "../../src/fieldKinds.ts";
import { KINDS } from "../../src/kinds/all.ts";
import { fieldNameSchema } from "../../src/schema.ts";

describe("a field's kind (slice-003a2a)", () => {
  it("is read from its schema: text, an enum, a whole number, yes or no, each nullable or not", () => {
    expect(fieldKindOf(z.string())).toEqual({ type: "string", nullable: false });
    expect(fieldKindOf(z.enum(["a", "b"]).nullable())).toEqual({
      type: "string",
      enum: ["a", "b"],
      nullable: true,
    });
    expect(fieldKindOf(z.number().int().min(1))).toMatchObject({
      type: "integer",
      minimum: 1,
      nullable: false,
    });
    expect(fieldKindOf(z.boolean())).toEqual({ type: "boolean", nullable: false });
    expect(fieldKindOf(z.boolean().nullable())).toEqual({ type: "boolean", nullable: true });
    expect(() => fieldKindOf(z.number())).toThrow(z.ZodError);
  });

  it("is read for each of a kind's fields, a branded one as its kind", () => {
    const kinds = fieldKindsOf(KINDS.runEnded);
    expect(kinds.get(fieldNameSchema.parse("durationMs"))).toMatchObject({
      type: "integer",
      minimum: 0,
      nullable: false,
    });
    expect(kinds.get(fieldNameSchema.parse("savedByCacheMs"))).toMatchObject({
      type: "integer",
      nullable: true,
    });
    expect(fieldKindsOf(KINDS.runStarted).get(fieldNameSchema.parse("cacheIgnored"))).toEqual({
      type: "boolean",
      nullable: false,
    });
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
    const count = fieldKindOf(z.number().int());
    const seen = fieldKindOf(z.boolean());
    expect(["0", "12", "-3"].map((text) => valueAs(count, text))).toEqual([0, 12, -3]);
    expect(["01", "1.5", "ten", ""].map((text) => valueAs(count, text))).toEqual([
      "01",
      "1.5",
      "ten",
      "",
    ]);
    expect(["true", "false", "1"].map((text) => valueAs(seen, text))).toEqual([true, false, "1"]);
    expect(valueAs(fieldKindOf(z.string()), "12")).toBe("12");
    expect(valueAs(count, null)).toBeNull();
    expect(valueAs(undefined, "12")).toBe("12");
  });
});
