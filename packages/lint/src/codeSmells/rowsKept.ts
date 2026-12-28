import { type ShownWords, shownWords } from "dalbo-brands";
import type { RepoPath } from "dalbo-limits";
import type { SmellRow } from "./codeSmells.contract.ts";

/**
 * A list of counts that only goes down, whichever it is (slices 023a and 023b1): a row for each count of any, at that count. One past its
 * row, or with none, fails naming each place; one under its row fails too, until the row is lowered to it, or taken out at none.
 */

/** What every list's row has. */
type Held = Pick<SmellRow, "most" | "approvedBy">;
/** What every place counted has. */
interface Placed {
  readonly file: ReturnType<ShownWords["trim"]>;
  readonly line: SmellRow["most"];
}

/** One list: its file; what a count is kept by, in the order of its rows and in words; and a row for one. */
export interface ListKept<By, Site extends By & Placed, Row extends By & Held> {
  readonly file: RepoPath;
  readonly keyOf: (by: By) => ShownWords;
  readonly say: (by: By) => ShownWords;
  readonly rowOf: (site: Site, most: Held["most"]) => Row;
}

const byKeyOf = <By, Site extends By & Placed, Row extends By & Held>(
  { keyOf }: ListKept<By, Site, Row>,
  rows: readonly Row[],
): ReadonlyMap<ShownWords, Row> => new Map(rows.map((row) => [keyOf(row), row]));

/** A row for each count of any, at that count, in the list's order. */
export const rowsOf = <By, Site extends By & Placed, Row extends By & Held>(
  { keyOf, rowOf }: ListKept<By, Site, Row>,
  sites: readonly Site[],
): readonly Row[] =>
  [...Map.groupBy(sites, keyOf).values()]
    .flatMap((each) => each.slice(0, 1).map((site) => rowOf(site, each.length)))
    .toSorted((one, other) => (keyOf(one) < keyOf(other) ? -1 : 1));

/** Each row past what the list has for it, at today's count. */
export const rowsRisen = <By, Site extends By & Placed, Row extends By & Held>(
  list: ListKept<By, Site, Row>,
  today: readonly Row[],
  rows: readonly Row[],
): readonly Row[] => {
  const listed = byKeyOf(list, rows);
  return today.filter((row) => row.most > (listed.get(list.keyOf(row))?.most ?? 0));
};

const byPlace = (one: Placed, other: Placed) => {
  if (one.file === other.file) return one.line - other.line;
  return one.file < other.file ? -1 : 1;
};

const placesOf = <By, Site extends By & Placed, Row extends By & Held>(
  { keyOf }: ListKept<By, Site, Row>,
  row: Row,
  sites: readonly Site[],
): readonly ShownWords[] =>
  sites
    .filter((site) => keyOf(site) === keyOf(row))
    .toSorted(byPlace)
    .map(({ file, line }) => shownWords(`    ${file}:${String(line)}`));

/** The rows that rose, the list's own, and everything counted. */
interface Past<Site, Row> {
  readonly risen: readonly Row[];
  readonly rows: readonly Row[];
  readonly sites: readonly Site[];
}

/** What's said of each row past the list's: a line for it, then each place. */
export const pastLines = <By, Site extends By & Placed, Row extends By & Held>(
  list: ListKept<By, Site, Row>,
  { risen, rows, sites }: Past<Site, Row>,
): readonly ShownWords[] => {
  const listed = byKeyOf(list, rows);
  return risen.flatMap((row) => [
    shownWords(
      `✗ ${list.say(row)}: ${String(row.most)}, past the ${String(listed.get(list.keyOf(row))?.most ?? 0)} ${list.file} allows`,
    ),
    ...placesOf(list, row, sites),
  ]);
};

/** What's said of each row above today's count. */
export const underLines = <By, Site extends By & Placed, Row extends By & Held>(
  list: ListKept<By, Site, Row>,
  today: readonly Row[],
  rows: readonly Row[],
): readonly ShownWords[] => {
  const now = byKeyOf(list, today);
  return rows.flatMap((row) => {
    const count = now.get(list.keyOf(row))?.most ?? 0;
    const to = count === 0 ? "none: take its row out" : `${String(count)}: lower it to that`;
    return count < row.most
      ? [
          shownWords(
            `✗ ${list.file} allows ${list.say(row)} ${String(row.most)}, and there's ${to}`,
          ),
        ]
      : [];
  });
};

export const twiceLines = <By, Site extends By & Placed, Row extends By & Held>(
  { file, keyOf, say }: ListKept<By, Site, Row>,
  rows: readonly Row[],
): readonly ShownWords[] =>
  rows
    .filter((row, at) => rows.findIndex((other) => keyOf(other) === keyOf(row)) !== at)
    .map((row) => shownWords(`✗ ${file} lists ${say(row)} twice`));

/** Today's rows, each with the words that approved it before; and one that rose, with `approvedBy`, where it's given. */
export const rowsToday = <By, Site extends By & Placed, Row extends By & Held>(
  list: ListKept<By, Site, Row>,
  { today, rows }: Readonly<Record<"today" | "rows", readonly Row[]>>,
  approvedBy: Held["approvedBy"] | null = null,
): readonly Row[] => {
  const listed = byKeyOf(list, rows);
  const rose = new Set(approvedBy === null ? [] : rowsRisen(list, today, rows));
  return today.map((row) =>
    rose.has(row) ? { ...row, approvedBy } : { ...listed.get(list.keyOf(row)), ...row },
  );
};

/** A row whose count moved: what it came from, and by how many, up or down. */
export interface Moved<Row extends Held> {
  readonly row: Row;
  readonly from: Held["most"];
  readonly by: Held["most"];
}

/** Each row that rose, and each that fell, one that's gone as it was. */
export interface ListMoved<Row extends Held> {
  readonly rose: readonly Moved<Row>[];
  readonly fell: readonly Moved<Row>[];
}

/** What moved from `was` to `is`. */
export const rowsMoved = <By, Site extends By & Placed, Row extends By & Held>(
  list: ListKept<By, Site, Row>,
  was: readonly Row[],
  is: readonly Row[],
): ListMoved<Row> => {
  const [before, after] = [byKeyOf(list, was), byKeyOf(list, is)];
  const mostIn = (rows: typeof before, row: Row) => rows.get(list.keyOf(row))?.most ?? 0;
  const moves = (rows: readonly Row[], others: typeof before): readonly Moved<Row>[] =>
    rows.flatMap((row) => {
      const by = row.most - mostIn(others, row);
      return by > 0 ? [{ row, from: mostIn(before, row), by }] : [];
    });
  return { rose: moves(is, before), fell: moves(was, after) };
};
