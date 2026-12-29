import { type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { Count, List, PackageKnown } from "#src/counts/approvedLists.ts";
import type { Approval } from "#src/counts/held/listsHeld.contract.ts";
import type { Row } from "#src/counts/listRows.ts";

/** One row of a list, at what's counted by it today (slice-047d, Design 7). */

/** What a row says, whatever list it's in, **its fields in the order they're in:** a shape that names one would put it first, and the diff would be of every row. */
export const partsSchema = z.looseObject({});
type Parts = Inferred<typeof partsSchema>;

/** A row as it's in the file, and as it's read. */
export interface Written {
  readonly parts: Parts;
  readonly row: Row;
}
/** The row to be written: none where nothing's counted by it. One that would rise with no approval is as it was, and named. */
export interface RowToday {
  readonly parts: readonly Parts[];
  readonly wouldRise: readonly ShownWords[];
}
const written = (...parts: readonly Parts[]): RowToday => ({ parts, wouldRise: [] });

const manyIn = (counts: readonly Count[]) => counts.reduce((sum, { many }) => sum + many, 0);

export const rowToday = (
  { parts, row: { name, says } }: Written,
  counts: readonly Count[],
  approval: Approval | null,
): RowToday => {
  const many = manyIn(counts);
  if (many === 0) return written();
  if (says === null || many === says) return written(parts);
  if (many < says) return written({ ...parts, most: many });
  if (approval !== null) return written({ ...parts, most: many, approvedBy: { ...approval } });
  return {
    parts: [parts],
    wouldRise: [shownWords(`✗ ${name}: ${String(says)} would rise to ${String(many)}`)],
  };
};

/** What a new row would be for, by the first of its counts; none where a row of the list says why too, which only a person can. */
const saidOf = ({ newRow }: List, counts: readonly Count[], packages: readonly PackageKnown[]) =>
  newRow === undefined ? [] : counts.slice(0, 1).map((count) => newRow(count, packages));

/** What's counted and has no row, and the packages it's among. */
export interface Unlisted {
  readonly name: ShownWords;
  readonly counts: readonly Count[];
  readonly packages: readonly PackageKnown[];
}
/** A row of its own, where an approval's given and nothing more is to be said of it. */
export const newToday = (
  list: List,
  { name, counts, packages }: Unlisted,
  approval: Approval | null,
): RowToday => {
  const many = manyIn(counts);
  const [said] = saidOf(list, counts, packages);
  if (said !== undefined && approval !== null)
    return written({ ...said, most: many, approvedBy: { ...approval } });
  const byHand =
    said === undefined ? ": put it right, or write its row, with why and an approval of it" : "";
  return {
    parts: [],
    wouldRise: [shownWords(`✗ ${name}: ${String(many)} counted, with no row${byHand}`)],
  };
};
