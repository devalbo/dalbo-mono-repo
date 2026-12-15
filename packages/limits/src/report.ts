import { defaultBranded, shownWords } from "dalbo-brands";
import type { Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";

/**
 * What a check says, and the paths it reads (slice-017, Design 3), in place of bfg-mono-repo's
 * tooling `CheckReport` and `filePathSchema` at 7ce6e0d.
 */

/** A path from the repo's root, as git lists it: a file, or a folder of files. */
export const repoPathSchema = defaultBranded("RepoPath", z.string().min(1)).schema();
export type RepoPath = Inferred<typeof repoPathSchema>;

/** A folder on disk, as a check is given it: the repo's root, or where it's run from. */
export const folderPathSchema = defaultBranded("FolderPath", z.string().min(1)).schema();
export type FolderPath = Inferred<typeof folderPathSchema>;

/** A check's verdict, and its lines: each refusal, then a summary. */
export interface CheckReport {
  readonly passed: boolean;
  readonly lines: readonly ShownWords[];
}

/** A report that passed, saying `line`. */
export const passing = (line: string): CheckReport => ({ passed: true, lines: [shownWords(line)] });

/** A report that failed, saying each of `lines`. */
export const failing = (lines: readonly string[]): CheckReport => ({
  passed: false,
  lines: lines.map((line) => shownWords(line)),
});
