import { describe, expect, it } from "vitest";
import { csvOf, type CsvRow, EmptyTextStored } from "../../../../src/facts/export/csv.ts";
import { type FieldName, fieldNameSchema } from "../../../../src/facts/schema.ts";

const columns = (...names: string[]): readonly FieldName[] =>
  names.map((name) => fieldNameSchema.parse(name));
const row = (cells: Record<string, string | null>): CsvRow =>
  new Map(Object.entries(cells).map(([name, cell]) => [fieldNameSchema.parse(name), cell]));

/** A CSV of a row whose note is stored empty. */
const writing = () => csvOf(columns("id", "note"), [row({ id: "a", note: "" })]);

describe("a kind's CSV", () => {
  it("is its columns, then a line a row, each ended CRLF", () => {
    expect(
      csvOf(columns("id", "name"), [row({ id: "a", name: "one" }), row({ id: "b", name: "two" })]),
    ).toBe("id,name\r\na,one\r\nb,two\r\n");
  });

  it("is its columns alone with no rows", () => {
    expect(csvOf(columns("id", "author"), [])).toBe("id,author\r\n");
  });

  it("leaves null empty, and a column the row lacks", () => {
    expect(csvOf(columns("id", "note", "owner"), [row({ id: "a", note: null })])).toBe(
      "id,note,owner\r\na,,\r\n",
    );
  });

  it("quotes a cell with a comma, a quote or a line's end, doubling its quotes", () => {
    expect(
      csvOf(columns("a", "b", "c", "d"), [
        row({ a: "x, y", b: 'say "so"', c: "one\ntwo", d: "back\r" }),
      ]),
    ).toBe('a,b,c,d\r\n"x, y","say ""so""","one\ntwo","back\r"\r\n');
  });

  it("stops at text stored empty, naming its column", () => {
    expect(writing).toThrow(EmptyTextStored);
    expect(writing).toThrow("note holds an empty text, which a CSV can't tell from null");
  });
});
