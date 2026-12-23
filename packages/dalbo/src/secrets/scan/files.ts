import { type FilePath, filePathSchema } from "../../facts/basics/paths.ts";
import type { GitList } from "./ports.ts";

/** Which files the secrets scan reads, of those git lists (slice-024, Design 2). */

/** Left out: the snapshot, never changed, and the records' archive, scanned by slice-025. */
const ARCHIVES = ["archive/", "docs/dalbo/system-of-record/"];

/** The paths in git's list, each once, but the archives'. */
export const pathsIn = (list: GitList): readonly FilePath[] =>
  [...new Set(list.split("\0"))]
    .filter((path) => path !== "" && !ARCHIVES.some((folder) => path.startsWith(folder)))
    .map((path) => filePathSchema.parse(path));

/** Where test values are: each built from its parts (the style guide), so none is ever allowed. */
const TEST_VALUES = /(?:^|\/)tests\/|^docs\/dalbo\/features\//u;

export const holdsTestValues = (file: FilePath): boolean => TEST_VALUES.test(file);
