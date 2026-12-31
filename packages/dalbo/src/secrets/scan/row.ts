import { type Inferred, type ShownWords, shownWords, type CheckExit } from "dalbo-brands";
import { z } from "zod";
import { type FilePath, filePathSchema } from "dalbo-facts";
import { type AllowedRow, allowedAt, isFor, neverAllowed, shortOf } from "./allowed.ts";
import { type Match, matchesIn } from "./matches.ts";
import type { ReadFile, ScanPorts } from "./ports.ts";

/**
 * `scrubCheck --row <file>:<line> --allowed <list>` (slice-024, Design 5): the row to fill in for each
 * different match on a line devalbo has accepted. Run on purpose: a stop never prints a hash, since a
 * short secret can be guessed from one.
 */

/** A line of a file, as a stop names it: `docs/guide/stores.md:107`. */
export const placeSchema = z
  .string()
  .regex(/^.+:[1-9]\d*$/u, "a file, a colon and a line")
  .transform((place) => {
    const colon = place.lastIndexOf(":");
    return {
      file: filePathSchema.parse(place.slice(0, colon)),
      line: Number(place.slice(colon + 1)),
    };
  });
export type Place = Inferred<typeof placeSchema>;

/** The rows printed, alone on stdout, and every other word, on stderr (A2, 4). */
export interface RowsMade {
  readonly rows: readonly ShownWords[];
  readonly words: readonly ShownWords[];
  readonly exit: CheckExit;
}

/** No row, and why. */
const noRow = (why: ShownWords, exit: 1 | 2): RowsMade => ({
  rows: [],
  words: [why],
  exit,
});

/** What's said of one match: its row, or why it has none, and whether that's as asked. */
const answerTo = (
  match: Match,
  rows: readonly AllowedRow[],
): Omit<RowsMade, "exit"> & { readonly good: boolean } => {
  const { file, sha256, kind } = match;
  const where = `${file}:${String(match.line)}`;
  const never = neverAllowed(match);
  if (never !== null)
    return { rows: [], words: [shownWords(`${where}: ${never}, so no row`)], good: false };
  const row = rows.find((each) => isFor(each, match));
  return row === undefined
    ? {
        rows: [shownWords(JSON.stringify({ file, sha256, why: "", approved: "" }))],
        words: [],
        good: true,
      }
    : {
        rows: [],
        words: [shownWords(`${where}: ${kind} is allowed already, by the row ${shortOf(row)}`)],
        good: true,
      };
};

/** The matches on `place`'s line, or null when its file can't be read. */
const matchesAt = async (read: ReadFile, { file, line }: Place) => {
  const found = await read(file);
  if (found.is !== "read") return null;
  const matches = await matchesIn(file, found.text);
  return matches.filter((match) => match.line === line);
};

/** The rows for `place`, read against the list at `list`. */
export const rowsAt = async (
  { read }: Pick<ScanPorts, "read">,
  place: Place,
  list: FilePath,
): Promise<RowsMade> => {
  const allowed = await allowedAt(read, list);
  if (allowed.is === "unusable") return noRow(shownWords(`scrubCheck: ${allowed.why}`), 2);
  const matches = await matchesAt(read, place);
  if (matches === null) return noRow(shownWords(`scrubCheck: ${place.file} can't be read`), 2);
  if (matches.length === 0) {
    return noRow(
      shownWords(`${place.file}:${String(place.line)}: nothing the scan would stop on`),
      1,
    );
  }
  const different = matches.filter(
    (match, at) => matches.findIndex((other) => isFor(other, match)) === at,
  );
  const answers = different.map((match) => answerTo(match, allowed.rows));
  return {
    rows: answers.flatMap(({ rows }) => rows),
    words: [...new Set(answers.flatMap(({ words }) => words))],
    exit: answers.every(({ good }) => good) ? 0 : 1,
  };
};
