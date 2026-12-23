import { describe, expect, it } from "vitest";
import { exportPathSchema } from "../../../src/quick/quick.contract.ts";
import { valuesWritten } from "../../../src/quick/valuesWritten.ts";

/** What QUICK-01c doesn't meet: the kinds of value JSON has no word for, and a thing named and so not gone into (slice-031g). */

const textOf = (value: unknown): string => valuesWritten({ value }, new Set()).text;

describe("a value JSON has no word for", () => {
  it("is other from each like it", () => {
    const values = [1, "1", 1n, 2n, Symbol("1"), true, null, undefined, "undefined", Number.NaN];
    expect(new Set(values.map((value) => textOf(value))).size).toBe(values.length);
  });
});

describe("what's named as not to be written", () => {
  it("isn't gone into, and is still there by its name", () => {
    class Table {
      readonly rows = 1;
    }
    const left = new Set([exportPathSchema.parse("drawn.tables")]);
    const drawn = { tables: { one: new Table(), two: new Table() } };
    const { refused, text } = valuesWritten({ drawn }, left);
    expect(refused).toEqual([]);
    expect(text).not.toBe(valuesWritten({ drawn: {} }, left).text);
  });
});
