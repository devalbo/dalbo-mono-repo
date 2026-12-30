import { describe, expect, it } from "vitest";
import {
  csvOf,
  type CsvRow,
  csvRowsOf,
  csvTextSchema,
  EmptyTextStored,
} from "#src/facts/export/csv.ts";
import { type FieldName, fieldNameSchema, type FieldValue } from "dalbo-facts";
import type { z } from "zod";

/** A field's name as a test writes it. */
type Written = z.input<typeof fieldNameSchema>;

const columns = (...names: readonly Written[]): readonly FieldName[] =>
  names.map((name) => fieldNameSchema.parse(name));
const row = (cells: Readonly<Record<Written, FieldValue>>): CsvRow =>
  new Map(Object.entries(cells).map(([name, cell]) => [fieldNameSchema.parse(name), cell]));

const read = (text: z.input<typeof csvTextSchema>, ...names: readonly Written[]) =>
  csvRowsOf(csvTextSchema.parse(text), columns(...names));

/** A CSV of a row whose note is stored empty. */
const writing = () => csvOf(columns("id", "note"), [row({ id: "a", note: "" })]);

describe("a kind's CSV", () => {
  it("is its columns, then a line a row, each ended CRLF", () => {
    // Act, Assert
    expect(
      csvOf(columns("id", "name"), [row({ id: "a", name: "one" }), row({ id: "b", name: "two" })]),
    ).toBe("id,name\r\na,one\r\nb,two\r\n");
  });

  it("writes a whole number in digits, and yes or no as true or false (slice-003a2a)", () => {
    // Act, Assert
    expect(
      csvOf(columns("id", "count", "seen"), [
        row({ id: "a", count: 0, seen: true }),
        row({ id: "b", count: 12, seen: false }),
      ]),
    ).toBe("id,count,seen\r\na,0,true\r\nb,12,false\r\n");
  });

  it("is its columns alone with no rows", () => {
    // Act, Assert
    expect(csvOf(columns("id", "author"), [])).toBe("id,author\r\n");
  });

  it("leaves null empty, and a column the row lacks", () => {
    // Act, Assert
    expect(csvOf(columns("id", "note", "owner"), [row({ id: "a", note: null })])).toBe(
      "id,note,owner\r\na,,\r\n",
    );
  });

  it("quotes a cell with a comma, a quote or a line's end, doubling its quotes", () => {
    // Act, Assert
    expect(
      csvOf(columns("a", "b", "c", "d"), [
        row({ a: "x, y", b: 'say "so"', c: "one\ntwo", d: "back\r" }),
      ]),
    ).toBe('a,b,c,d\r\n"x, y","say ""so""","one\ntwo","back\r"\r\n');
  });

  it("stops at text stored empty, naming its column", () => {
    // Act, Assert
    expect(writing).toThrow(EmptyTextStored);
    expect(writing).toThrow("note holds an empty text, which a CSV can't tell from null");
  });
});

describe("a kind's CSV read back", () => {
  it("gives each row csvOf wrote, an empty cell null, a quoted one as it was", () => {
    // Arrange
    const rows = [
      row({ a: "x, y", b: 'say "so"', c: "one\ntwo", d: null }),
      row({ a: "plain", b: null, c: "back\r", d: "z" }),
    ];

    // Act, Assert
    expect(read(csvOf(columns("a", "b", "c", "d"), rows), "a", "b", "c", "d")).toStrictEqual({
      is: "read",
      rows,
    });
    expect(read("id,note\r\n", "id", "note")).toStrictEqual({ is: "read", rows: [] });
  });

  it("refuses what csvOf doesn't write: no line's end last, a stray quote, nothing", () => {
    // Arrange
    const notCsv = { is: "refused", why: "it isn't a CSV as dalbo writes one" };

    // Act, Assert
    expect(read("id,note\r\na,b", "id", "note")).toStrictEqual(notCsv);
    expect(read('id,note\r\na"b,c\r\n', "id", "note")).toStrictEqual(notCsv);
    expect(read("", "id")).toStrictEqual({ is: "refused", why: "its columns aren't id" });
  });

  it("refuses other columns, and a row without a cell a column", () => {
    // Act, Assert
    expect(read("id,name\r\n", "id", "note")).toStrictEqual({
      is: "refused",
      why: "its columns aren't id,note",
    });
    expect(read("id,note\r\na,b\r\nc\r\n", "id", "note")).toStrictEqual({
      is: "refused",
      why: "its row 2 hasn't a cell a column",
    });
  });
});
