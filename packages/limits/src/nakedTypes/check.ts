import { countsOf, shownWords } from "dalbo-brands";
import { failing, passing, type RepoPath } from "#src/report.ts";
import { LIST_FILE } from "./list.ts";
import type { NakedReport, NakedRow, NakedType } from "./naked.contract.ts";

/**
 * naked-types' judging (slice-038b, Design 4 to 6): a `string` or `number` written as a type is refused, but in a file
 * listed when the check came in, whose count only goes down, and each step down is kept.
 */

type Counted = "file" | "naked type" | "refusal";
const manyOf = ({ length }: Pick<readonly Counted[], "length">, one: Counted) =>
  `${String(length)} ${one}${length === 1 ? "" : "s"}`;
const placeOf = ({ line, column }: NakedType) => `${String(line)}:${String(column)}`;

/** A file not listed: each of its naked types, by its place. */
const unlisted = (file: RepoPath, found: readonly NakedType[]) =>
  found.map(
    (one) =>
      `✗ ${file}:${placeOf(one)}: a naked ${one.word}: give it a brand (the style guide's "Every string is branded")`,
  );

/** A listed file, held to its row: which of them is new can't be known, so each place is said. */
const againstRow = (
  { file, naked: listed }: NakedRow,
  found: readonly NakedType[],
  isThere: boolean,
) => {
  if (found.length === listed) return [];
  if (found.length === 0)
    return [
      `✗ ${file}: ${isThere ? "no naked type now" : "not there now"}, and ${LIST_FILE} lists it at ${String(listed)}: remove its row`,
    ];
  const now = `✗ ${file}: ${manyOf(found, "naked type")}`;
  return found.length > listed
    ? [
        `${now}, grown from the ${String(listed)} ${LIST_FILE} lists: a listed file may only go down. They're at ${found.map((one) => placeOf(one)).join(", ")}`,
      ]
    : [
        `${now}, below the ${String(listed)} ${LIST_FILE} lists: lower its row to ${String(found.length)}, so it's kept`,
      ];
};

export const nakedReport: NakedReport = (found, held, list) => {
  const there = new Set(held.map(({ file }) => file));
  const byFile = Map.groupBy(found, ({ file }) => file);
  const listed = new Set(list.map(({ file }) => file));
  const lines = [
    ...[...byFile].flatMap(([file, naked]) => (listed.has(file) ? [] : unlisted(file, naked))),
    ...list.flatMap((row) => againstRow(row, byFile.get(row.file) ?? [], there.has(row.file))),
  ].map((line) => shownWords(line));
  const counts = countsOf(
    found.map(({ file, word }) => ({ of: word, in: file })),
    true,
  );
  const files = manyOf(held, "file");
  return lines.length === 0
    ? passing(
        shownWords(
          `naked-types ✓: ${files}, none with a naked type but the ${String(list.length)} listed, ${String(found.length)} in all`,
        ),
        counts,
      )
    : failing(
        [...lines, shownWords(`naked-types ✗: ${manyOf(lines, "refusal")}, of ${files}`)],
        counts,
      );
};
