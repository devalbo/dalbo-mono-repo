import { describe, expect, it } from "vitest";
import { exportPathSchema } from "#src/quick/quick.contract.ts";
import { valuesWritten } from "#src/quick/contract/valuesWritten.ts";

/** What QUICK-01c doesn't meet: the kinds of value JSON has no word for, and a thing named and so not gone into (slice-031g). */

describe("a value JSON has no word for", () => {
  it("is other from each like it", () => {
    // Arrange
    const values = [1, "1", 1n, 2n, Symbol("1"), true, null, undefined, "undefined", Number.NaN];

    // Act
    const texts = values.map((value) => valuesWritten({ value }, new Set()).text);

    // Assert
    expect(new Set(texts).size).toBe(values.length);
  });
});

describe("a list, a Set and a Map of the same things", () => {
  it("are each other than the rest", () => {
    // Arrange
    const pairs: readonly (readonly ["a", 1])[] = [["a", 1]];
    const values = [pairs, new Set(pairs), new Map(pairs)];

    // Act
    const texts = values.map((value) => valuesWritten({ value }, new Set()).text);

    // Assert
    expect(new Set(texts).size).toBe(values.length);
  });
});

/** What has itself in it, one thing between. */
interface Round {
  readonly next: { readonly back: Round };
}

describe("a thing met within itself, with another between", () => {
  it("is refused by where it's met again", () => {
    // Arrange
    const round: Round = {
      next: {
        get back() {
          return round;
        },
      },
    };

    // Act, Assert
    expect(valuesWritten({ round }, new Set()).refused).toStrictEqual(["round.next.back"]);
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
    expect(refused).toStrictEqual([]);

    // Act, Assert
    expect(text).not.toBe(valuesWritten({ drawn: {} }, left).text);
  });
});
