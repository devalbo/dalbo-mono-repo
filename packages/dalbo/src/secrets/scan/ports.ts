import { defaultBranded, type Inferred, type ShownWords, shownWords } from "dalbo-brands";
import { z } from "zod";
import type { FilePath, FileText } from "../../facts/basics/paths.ts";

/**
 * What the secrets scan reads through (slice-024, Design 2), so its judging is pure and the unit
 * tests reach it: `bin/scrubCheck.ts` gives git's list and Node's files, a test its own.
 */

/** Git's list of files as it prints it with `-z`: each name whole, NUL after it. */
export const gitListSchema = defaultBranded("GitList", z.string()).schema();
export type GitList = Inferred<typeof gitListSchema>;

/** A file read: its text; gone, which is not found and nothing else; or any other failure. */
export type FileRead =
  | { readonly is: "read"; readonly text: FileText }
  | { readonly is: "gone" }
  | { readonly is: "failed" };

export type ReadFile = (path: FilePath) => Promise<FileRead>;

export interface ScanPorts {
  /** The files git has or would add, from the repo's root; null when git fails. */
  readonly gitList: () => Promise<GitList | null>;
  readonly read: ReadFile;
}

/** What a scan says, and its exit: 0 nothing to stop on, 1 something, 2 it couldn't look. */
export interface Scanned {
  readonly lines: readonly ShownWords[];
  readonly exit: 0 | 1 | 2;
}

/** Lines said, with their exit. */
export const said = (lines: readonly string[], exit: Scanned["exit"]): Scanned => ({
  lines: lines.map((line) => shownWords(line)),
  exit,
});

/** A scan that couldn't look, and why. */
export const unread = (why: string): Scanned => said([`scrubCheck: ${why}`], 2);
