import { counted, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { type FilePath, type FileText, fileTextSchema } from "dalbo-facts";
import { z } from "zod";
import { type Sha256, sha256Of } from "#src/facts/export/manifest.ts";
import {
  type PlainText,
  plainTextSchema,
  type SecretKind,
  secretsIn,
} from "#src/secrets/shapes.ts";
import { placeholdersIn } from "#src/secrets/withheld.ts";

/**
 * Each match of a file's text as data (slice-024, Designs 3 and 5): its file, line and kind, and the
 * SHA-256 of what the scrubber would take out, never the text itself.
 */

const matchLineSchema = counted("the line a match is on, from 1", z.number().int().positive());

export interface Match {
  readonly file: FilePath;
  readonly line: Inferred<typeof matchLineSchema>;
  readonly kind: SecretKind;
  readonly sha256: Sha256;
}

/** The text's lines: a last newline ends the last line; it doesn't start one. */
export const linesOf = (text: FileText): readonly FileText[] =>
  text
    .replace(/\n$/u, "")
    .split("\n")
    .map((line) => fileTextSchema.parse(line));

/** A match before it's hashed: where it is, its kind, and the text matched, for its hash alone. */
type Span = Omit<Match, "sha256"> & { readonly matched: PlainText };

/** Each match in `text`, each line judged alone, as `scrubText` judges it; nothing awaited. */
const spansIn = (file: FilePath, text: FileText): readonly Span[] =>
  linesOf(text).flatMap((line, at) =>
    secretsIn(line, placeholdersIn(line)).map(({ start, end, kind }) => ({
      file,
      line: at + 1,
      kind,
      matched: plainTextSchema.parse(line.slice(start, end)),
    })),
  );

/** Each match in `text`, hashed. */
export const matchesIn = (file: FilePath, text: FileText): Promise<readonly Match[]> =>
  Promise.all(
    spansIn(file, text).map(async ({ matched, ...match }) => {
      const sha256 = await sha256Of(new TextEncoder().encode(matched));
      return { ...match, sha256 };
    }),
  );

/** The matches as lines, `  <file>:<line>: <kind>`: each kind on a line said once (A2, 5). */
export const shown = (matches: readonly Omit<Match, "sha256">[]): readonly ShownWords[] => [
  ...new Set(
    matches.map(({ file, line, kind }) => shownWords(`  ${file}:${String(line)}: ${kind}`)),
  ),
];

/** A text's stops as lines, with no hash, so `--text` needn't wait (A3, 2 and 3). */
export const shownIn = (file: FilePath, text: FileText): readonly ShownWords[] =>
  shown(spansIn(file, text));
