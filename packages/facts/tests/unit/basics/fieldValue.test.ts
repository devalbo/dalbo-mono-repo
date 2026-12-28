import { describe, expect, it } from "vitest";
import { enumLiteralSchema } from "#src/basics/fieldValue.ts";

describe("an enum's value, as it's written into SQL", () => {
  it("is letters, digits and dashes", () => {
    // Act
    const literal = enumLiteralSchema.parse("sliceAdded-2");

    // Assert
    expect(literal).toBe("sliceAdded-2");
  });

  it.each(["a' OR 1", "'a", "a b", "a_b", ""])("is never %j, which could end it", (wrong) => {
    // Act
    const read = enumLiteralSchema.safeParse(wrong);

    // Assert
    expect(read.success).toBe(false);
  });
});
