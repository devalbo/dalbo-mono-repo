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

/** A row a CSV gives back: each cell its text, or null where it's empty. */
export type CsvCells = ReadonlyMap<FieldName, string | null>;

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
  if (typeof value !== "string") return String(value);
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

/** A CSV read: its rows, each by the columns asked for; or why it isn't one `csvOf` writes. */
export type CsvRead =
  | { readonly is: "read"; readonly rows: readonly CsvCells[] }
  | { readonly is: "refused"; readonly why: string };

/** A cell, quoted or not, then what ends it: a comma, or a line's end. */
const CELL = /(?:"(?:[^"]|"")*"|[^",\r\n]*)(?:,|\r\n)/uy;

/** Each line's cells, as written: a quoted cell's doubled quotes made one; null when it isn't a CSV. */
const linesIn = (text: CsvText): readonly (readonly string[])[] | null => {
  const lines: string[][] = [];
  let line: string[] = [];
  CELL.lastIndex = 0;
  while (CELL.lastIndex < text.length) {
    const found = CELL.exec(text);
    if (found === null) return null;
    const [whole] = found;
    const ended = whole.endsWith("\r\n");
    const cell = whole.slice(0, ended ? -2 : -1);
    line.push(cell.startsWith('"') ? cell.slice(1, -1).replaceAll('""', '"') : cell);
    if (ended) {
      lines.push(line);
      line = [];
    }
  }
  return lines;
};

/** A cell's value: an empty one null; a row has a cell a column, so none is missing. */
const valueOf = (cell: string | undefined): string | null =>
  cell === undefined || cell === "" ? null : cell;

/**
 * A CSV `csvOf` wrote, read back (`facts import`, slice-003a2d): its first line `columns`, then a
 * row a line, each with a cell a column; an empty cell null.
 */
export const csvRowsOf = (text: CsvText, columns: readonly FieldName[]): CsvRead => {
  const lines = linesIn(text);
  if (lines === null) return { is: "refused", why: "it isn't a CSV as dalbo writes one" };
  const [head, ...rest] = lines;
  if (head?.join(",") !== columns.join(",")) {
    return { is: "refused", why: `its columns aren't ${columns.join(",")}` };
  }
  const short = rest.findIndex((cells) => cells.length !== columns.length);
  if (short !== -1) {
    return { is: "refused", why: `its row ${String(short + 1)} hasn't a cell a column` };
  }
  return {
    is: "read",
    rows: rest.map(
      (cells): CsvCells => new Map(columns.map((column, at) => [column, valueOf(cells.at(at))])),
    ),
  };
};
