import { type ShownWords, shownWords } from "dalbo-brands";

/** A column of `dalbo usage`'s tables: its heading, its cell for a line, and which side it's flush to. */
export interface Column<Line> {
  readonly head: string;
  readonly cell: (line: Line) => string;
  readonly flush: "left" | "right";
}

/** The lines under their headings, each column as wide as its widest, two spaces between. */
export const tableOf = <Line>(
  columns: readonly Column<Line>[],
  lines: readonly Line[],
): ShownWords => {
  const sized = columns.map((column) => ({
    ...column,
    width: Math.max(column.head.length, ...lines.map((line) => column.cell(line).length)),
  }));
  const row = (cells: (column: Column<Line>) => string) =>
    sized
      .map((column) =>
        column.flush === "left"
          ? cells(column).padEnd(column.width)
          : cells(column).padStart(column.width),
      )
      .join("  ")
      .trimEnd();
  return shownWords(
    [row(({ head }) => head), ...lines.map((line) => row(({ cell }) => cell(line)))].join("\n"),
  );
};
