import { describe, expect, it } from "vitest";
import { exportPathSchema } from "#src/quick/quick.contract.ts";
import { valuesWritten } from "#src/quick/contract/valuesWritten.ts";

/** What QUICK-01c doesn't meet: the kinds of value JSON has no word for, and a thing named and so not gone into (slice-031g). */

const textOf = (value: unknown) => valuesWritten({ value }, new Set()).text;

describe("a value JSON has no word for", () => {
  it("is other from each like it", () => {
    // Arrange
    const values = [1, "1", 1n, 2n, Symbol("1"), true, null, undefined, "undefined", Number.NaN];

    // Act, Assert
    expect(new Set(values.map((value) => textOf(value))).size).toBe(values.length);
  });
});

describe("what's named as not to be written", () => {
  it("isn't gone into, and is still there by its name", () => {
    // Arrange
    class Table {
      readonly rows = 1;
    }
    const left = new Set([exportPathSchema.parse("drawn.tables")]);
    const drawn = { tables: { one: new Table(), two: new Table() } };

    // Act
    const { refused, text } = valuesWritten({ drawn }, left);

    // Assert
    expect(refused).toEqual([]);

    // Act, Assert
    expect(text).not.toBe(valuesWritten({ drawn: {} }, left).text);
  });
});
