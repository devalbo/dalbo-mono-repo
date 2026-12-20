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
export const linesOf = (text: FileText): readonly string[] => text.replace(/\n$/u, "").split("\n");

/** Where a match is and its kind, with its text's bytes, for its hash alone. */
interface Span extends Pick<Match, "file" | "line" | "kind"> {
  readonly bytes: Uint8Array;
}

/** Each match in `text`, each line judged alone, as `scrubText` judges it. */
export const spansIn = (file: FilePath, text: FileText): readonly Span[] =>
  linesOf(text).flatMap((line, at) =>
    secretsIn(line, placeholdersIn(line)).map(({ start, end, kind }) => ({
      file,
      line: at + 1,
      kind,
      bytes: new TextEncoder().encode(line.slice(start, end)),
    })),
  );

/** Each match in `text`, hashed. */
export const matchesIn = (file: FilePath, text: FileText): Promise<readonly Match[]> =>
  Promise.all(
    spansIn(file, text).map(async ({ bytes, ...match }) => ({
      ...match,
      sha256: await sha256Of(bytes),
    })),
  );

/** The matches as lines: one for each line of a file, naming each kind on it once. */
export const shownByLine = (matches: readonly Omit<Match, "sha256">[]): readonly string[] => {
  const kinds = new Map<string, Set<SecretKind>>();
  for (const { file, line, kind } of matches) {
    const where = `${file}:${String(line)}`;
    kinds.set(where, (kinds.get(where) ?? new Set()).add(kind));
  }
  return [...kinds].map(([where, each]) => `  ${where}: ${[...each].join(", ")}`);
};
