import type { FilePath, FileText } from "../../adapters/ports.ts";
import { type Sha256, sha256Of } from "../../facts/export/manifest.ts";
import { type SecretKind, secretsIn } from "../shapes.ts";
import { placeholdersIn } from "../withheld.ts";

/**
 * Each match of a file's text as data (slice-024, Designs 3 and 5): its file, line and kind, and the
 * SHA-256 of what the scrubber would take out, never the text itself.
 */

export interface Match {
  readonly file: FilePath;
  readonly line: number;
  readonly kind: SecretKind;
  readonly sha256: Sha256;
}

/** The text's lines: a last newline ends the last line; it doesn't start one. */
const linesOf = (text: FileText): readonly string[] => text.replace(/\n$/u, "").split("\n");

/** Each match in `text`, each line judged alone, as `scrubText` judges it. */
export const matchesIn = (file: FilePath, text: FileText): Promise<readonly Match[]> =>
  Promise.all(
    linesOf(text).flatMap((line, at) =>
      secretsIn(line, placeholdersIn(line)).map(async ({ start, end, kind }) => ({
        file,
        line: at + 1,
        kind,
        sha256: await sha256Of(new TextEncoder().encode(line.slice(start, end))),
      })),
    ),
  );

/** The matches as lines, `  <file>:<line>: <kind>`: each kind on a line said once (A2, 5). */
export const shown = (matches: readonly Match[]): readonly string[] => [
  ...new Set(matches.map(({ file, line, kind }) => `  ${file}:${String(line)}: ${kind}`)),
];
