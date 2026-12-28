import { defaultBranded } from "dalbo-brands";
import type { CheckCount, CheckExit, Inferred, ShownWords } from "dalbo-brands";
import { z } from "zod";

/** A program's words, as it was given them. */
export type Argv = readonly ReturnType<ShownWords["trim"]>[];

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

/** What a check ends with, its lines, each refusal and then a summary, and what it counted (slice-023h). */
export interface CheckReport {
  readonly exit: CheckExit;
  readonly lines: readonly ShownWords[];
  readonly counts: readonly CheckCount[];
}

/** A report that passed, saying `line`. */
export const passing = (line: ShownWords, counts: CheckReport["counts"]): CheckReport => ({
  exit: 0,
  lines: [line],
  counts,
});

/** A report that failed, saying each of `lines`. */
export const failing = (
  lines: readonly ShownWords[],
  counts: CheckReport["counts"],
): CheckReport => ({ exit: 1, lines, counts });

/** One that couldn't look, saying each of `lines`: it has no counts, which isn't having found none. */
export const unable = (lines: readonly ShownWords[]): CheckReport => ({
  exit: 2,
  lines,
  counts: [],
});
