import { counted, freeText, nonEmptyFreeText, shownWords } from "dalbo-brands";
import type { FreeText, NonEmptyFreeText, ShownWords } from "dalbo-brands";
import { expectTypeOf, describe, expect, it } from "vitest";
import { z } from "zod";

/**
 * The declared leaves (declaredLeaves.ts): free text and counts, each parsing as its plain schema
 * does and noting why it's plain where the closed-set walk reads it, in its JSON Schema.
 */

describe("free text", () => {
  it("parses any string, and notes it's the FreeText brand, saying what it is", () => {
    // Arrange
    const why = freeText("the host's own words");

    // Act
    const parsed = why.parse("a misplaced mark");
    const { brand, freeText: what } = z.toJSONSchema(why);

    // Assert
    expect({ parsed, brand, what }).toStrictEqual({
      parsed: "a misplaced mark",
      brand: "FreeText",
      what: "the host's own words",
    });
  });
});

describe("non-empty free text", () => {
  it.each([
    { text: "a misplaced mark", success: true },
    { text: " ", success: false },
    { text: "", success: false },
    { text: " a mark ", success: true },
    { text: " \t\n", success: false },
  ])("parses $text as free text with something in it ($success)", ({ text, success }) => {
    // Arrange
    const why = nonEmptyFreeText("the host's own words");

    // Act
    const parsed = why.safeParse(text);

    // Assert
    expect(parsed.success).toBe(success);
  });

  it("refuses an empty string as blank, and notes it's its own brand, saying what it is", () => {
    // Arrange
    const why = nonEmptyFreeText("the host's own words");

    // Act
    const issues = why.safeParse("").error?.issues;
    const { brand, freeText: what } = z.toJSONSchema(why);

    // Assert
    expect({ issues, brand, what }).toStrictEqual({
      issues: [expect.objectContaining({ message: "must not be blank" })],
      brand: "NonEmptyFreeText",
      what: "the host's own words",
    });
  });
});

describe("non-empty free text, as a type", () => {
  it("goes wherever free text does, but free text doesn't go where it does", () => {
    // Assert
    expectTypeOf<NonEmptyFreeText>().toExtend<FreeText>();
    expectTypeOf<FreeText>().not.toExtend<NonEmptyFreeText>();
  });
});

describe("a count", () => {
  it.each([
    { value: 3, success: true },
    { value: -1, success: false },
  ])("parses $value as its schema does ($success), noting what it counts", ({ value, success }) => {
    // Arrange
    const score = counted("a side's points", z.number().int().nonnegative());

    // Act
    const parsed = score.safeParse(value);
    const { counted: what } = z.toJSONSchema(score);

    // Assert
    expect({ success: parsed.success, what }).toStrictEqual({ success, what: "a side's points" });
  });
});

describe("shown words", () => {
  it("are the text a view wrote, branded so nothing else passes for them", () => {
    // Act
    const words: ShownWords = shownWords("You chose rock.");

    // Assert
    expect(words).toBe("You chose rock.");
  });
});
