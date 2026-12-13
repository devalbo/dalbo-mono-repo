import { defaultBranded } from "dalbo-brands";
import type { Inferred } from "dalbo-brands";
import { z } from "zod";
import type { FieldName, FieldValue } from "../schema.ts";

/**
 * A kind of row as `facts export` writes it (slice-003a2d, Design 1): a CSV, its first line the
 * columns, then a line a row, each ended `\r\n` (RFC 4180). A cell is quoted only when it holds a
 * comma, a quote or a line's end, a quote in it doubled. An empty cell is null: no text is stored
 * empty, so the two can't be confused, and one that is stops the export.
 */
export const csvTextSchema = defaultBranded("CsvText", z.string()).schema();
export type CsvText = Inferred<typeof csvTextSchema>;

/** A row's cell as its column holds it, by the column's name. */
export type CsvRow = ReadonlyMap<FieldName, FieldValue>;

/** Text stored empty: a store gone wrong, since no schema allows it. */
export class EmptyTextStored extends Error {
  readonly column: FieldName;
  constructor(column: FieldName) {
    super(`${column} holds an empty text, which a CSV can't tell from null`);
    this.column = column;
  }
}

const QUOTED = /[",\r\n]/u;

const cellOf = (column: FieldName, value: FieldValue | undefined): string => {
  if (value === "") throw new EmptyTextStored(column);
  if (value === null || value === undefined) return "";
  return QUOTED.test(value) ? `"${value.replaceAll('"', '""')}"` : value;
};

/** The rows as a CSV, in the order given, each with the columns given, in theirs. */
export const csvOf = (columns: readonly FieldName[], rows: readonly CsvRow[]): CsvText =>
  csvTextSchema.parse(
    [
      columns.join(","),
      ...rows.map((row) => columns.map((column) => cellOf(column, row.get(column))).join(",")),
    ]
      .map((line) => `${line}\r\n`)
      .join(""),
  );
