import { type ShownWords, shownWords } from "dalbo-brands";
import type { Commit } from "dalbo-facts";
import type { ConflictRow, ConflictsPrinted } from "#src/commits/conflicts.contract.ts";

/** `view conflicts` in words (slice-048): the table, then each conflict with its files. */

const CANT_FIND = shownWords(
  "Merging with no conflict isn't working together: the candidate's check shows that. Work not committed isn't seen.",
);

/** A commit as a person reads it. */
const short = (commit: Commit) => shownWords(commit.slice(0, 8));

/** What was found, in a cell: a branch that wasn't tried never looks like one with no conflict. */
const foundIn = (row: ConflictRow): ShownWords => {
  if (row.is === "no-start-kept")
    return shownWords("not tried: dalbo has no start of it, so no branch");
  if (row.is === "no-branch-here") return shownWords(`not tried: no branch ${row.branch} here`);
  const { length } = row.conflicts;
  if (length === 0) return shownWords("-");
  return shownWords(length === 1 ? "1 file" : `${String(length)} files`);
};

interface Cells {
  readonly slice: ConflictRow["slice"] | "SLICE";
  readonly head: ShownWords | "HEAD" | "-";
  readonly found: ShownWords;
}
const HEADS: Cells = { slice: "SLICE", head: "HEAD", found: shownWords("CONFLICTS") };

const cellsOf = (row: ConflictRow): Cells => ({
  slice: row.slice,
  head: row.is === "tried" ? short(row.head) : "-",
  found: foundIn(row),
});

const tableOf = (rows: readonly ConflictRow[]) => {
  const cells = [HEADS, ...rows.map((row) => cellsOf(row))];
  const wide = Math.max(...cells.map(({ slice }) => slice.length));
  return cells.map(
    ({ slice, head, found }) => `${slice.padEnd(wide)}  ${head.padEnd(8)}  ${found}`,
  );
};

const filesOf = (row: ConflictRow) =>
  row.is === "tried" && row.conflicts.length > 0
    ? [[`${row.slice}:`, ...row.conflicts.map((file) => `  ${file}`)]]
    : [];

export const conflictsPrinted: ConflictsPrinted = ({ main, rows }) => {
  const on = [`On main at ${short(main)}.`];
  const parts =
    rows.length === 0
      ? [on, ["no slice is being built"]]
      : [on, tableOf(rows), ...rows.flatMap((row) => filesOf(row)), [CANT_FIND]];
  return shownWords(parts.map((lines) => lines.join("\n")).join("\n\n"));
};
