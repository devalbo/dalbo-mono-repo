import { type CheckExit, type ShownWords, shownWords } from "dalbo-brands";
import type { FilePath, FileText } from "dalbo-facts";

/**
 * What the secrets scan reads through (slice-024, Design 2), so its judging is pure and the unit
 * tests reach it: `bin/scrubCheck.ts` gives the repo's list and Node's files, a test its own.
 */

/** A file read: its text; gone, which is not found and nothing else; or any other failure. */
export type FileRead =
  | { readonly is: "read"; readonly text: FileText }
  | { readonly is: "gone" }
  | { readonly is: "failed" };

export type ReadFile = (path: FilePath) => Promise<FileRead>;

export interface ScanPorts {
  /** The files the repo has or would add, each once, from its root; null where it can't say. */
  readonly listed: () => Promise<readonly FilePath[] | null>;
  readonly read: ReadFile;
}

/** What a scan says, and its exit: 0 nothing to stop on, 1 something, 2 it couldn't look. */
export interface Scanned {
  readonly lines: readonly ShownWords[];
  readonly exit: CheckExit;
}

/** Lines said, with their exit. */
export const said = (lines: readonly ShownWords[], exit: Scanned["exit"]): Scanned => ({
  lines,
  exit,
});

/** A scan that couldn't look, and why. */
export const unread = (why: ShownWords): Scanned => said([shownWords(`scrubCheck: ${why}`)], 2);
