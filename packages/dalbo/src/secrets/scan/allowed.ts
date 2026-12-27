import { type Inferred, nonEmptyFreeText, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import { type FilePath, filePathSchema, type FileText } from "dalbo-facts";
import { sha256Schema } from "../../facts/export/manifest.ts";
import { holdsTestValues } from "./files.ts";
import type { Match } from "./matches.ts";
import type { ReadFile } from "./ports.ts";

/**
 * The matches devalbo has accepted, `secrets-scan-allowed.approved.json` (slice-024, Design 3): a row
 * for each, by its file and the SHA-256 of the text matched, never the text.
 */

const rowSchema = z.strictObject({
  file: filePathSchema,
  sha256: sha256Schema,
  why: nonEmptyFreeText("why a match the secrets scan would stop on is no secret"),
  approved: nonEmptyFreeText("devalbo's words accepting a match of the secrets scan, and when"),
});
export type AllowedRow = Inferred<typeof rowSchema>;

const listSchema = z.array(rowSchema);

/** The list read, or why it can't be used. */
export type ListRead =
  | { readonly is: "read"; readonly rows: readonly AllowedRow[] }
  | { readonly is: "unusable"; readonly why: ShownWords };

const unusable = (why: ShownWords): ListRead => ({ is: "unusable", why });

/** A text read as the list; one that isn't JSON at all has none. */
const listOf = (text: FileText): ReturnType<typeof listSchema.safeParse> | null => {
  try {
    return listSchema.safeParse(JSON.parse(text));
  } catch {
    return null;
  }
};

/** The rows of the list at `path`. */
export const allowedAt = async (read: ReadFile, path: FilePath): Promise<ListRead> => {
  const file = await read(path);
  if (file.is !== "read") return unusable(shownWords(`${path} can't be read`));
  const rows = listOf(file.text);
  if (rows === null) return unusable(shownWords(`${path} isn't JSON`));
  if (rows.success) return { is: "read", rows: rows.data };
  const issues = rows.error.issues.map(({ path: at, message }) => `${at.join(".")} ${message}`);
  return unusable(shownWords(`${path} isn't a list of accepted matches: ${issues.join("; ")}`));
};

/** What a row and a match are paired by. */
type Keyed = Pick<AllowedRow, "file" | "sha256">;

export const isFor = (one: Keyed, other: Keyed): boolean =>
  one.file === other.file && one.sha256 === other.sha256;

/** A row's hash as it's shown: enough to find the row by. */
export const shortOf = ({ sha256 }: Keyed): ShownWords => shownWords(sha256.slice(0, 8));

/** Whether no row can ever allow a match: a key's is its BEGIN line alone, any key's (Design 9). */
export const neverAllowed = ({ file, kind }: Pick<Match, "file" | "kind">): ShownWords | null => {
  if (holdsTestValues(file)) {
    return shownWords("a test value is built from its parts, never allowed");
  }
  return kind === "a private key" ? shownWords("a private key is never allowed") : null;
};

/** Why a row is refused, the first reason that holds, or null when it's good. */
const refusalOf = (
  row: AllowedRow,
  before: readonly AllowedRow[],
  matches: readonly Match[],
): ShownWords | null => {
  if (before.some((other) => isFor(other, row))) return shownWords("it's listed twice");
  const match = matches.find((each) => isFor(each, row));
  if (match === undefined) return shownWords("it matches nothing there now, so take it out");
  return neverAllowed(match);
};

/** The matches judged by the rows: those allowed, those it stops on, and the rows refused, each said. */
export interface Judged {
  readonly allowed: readonly Match[];
  readonly stopped: readonly Match[];
  readonly refused: readonly ShownWords[];
}

export const judged = (matches: readonly Match[], rows: readonly AllowedRow[]): Judged => {
  const isAllowed = (match: Match): boolean =>
    neverAllowed(match) === null && rows.some((row) => isFor(row, match));
  return {
    allowed: matches.filter((match) => isAllowed(match)),
    stopped: matches.filter((match) => !isAllowed(match)),
    refused: rows.flatMap((row, at) => {
      const why = refusalOf(row, rows.slice(0, at), matches);
      return why === null ? [] : [shownWords(`  ${row.file} ${shortOf(row)}: ${why}`)];
    }),
  };
};
