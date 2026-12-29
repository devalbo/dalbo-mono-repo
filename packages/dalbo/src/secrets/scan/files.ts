import type { FilePath } from "dalbo-facts";

/** Which files the secrets scan reads, of those the repo has (slice-024, Design 2). */

/** Left out: the snapshot, never changed, and the records' archive, scanned by slice-025. */
const ARCHIVES = ["archive/", "docs/dalbo/system-of-record/"];

/** Those of `files` that are read: all but the archives'. */
export const readOf = (files: readonly FilePath[]): readonly FilePath[] =>
  files.filter((path) => !ARCHIVES.some((folder) => path.startsWith(folder)));

/** Where test values are: each built from its parts (the style guide), so none is ever allowed. */
const TEST_VALUES = /(?:^|\/)tests\/|^docs\/dalbo\/features\//u;

export const holdsTestValues = (file: FilePath): boolean => TEST_VALUES.test(file);
