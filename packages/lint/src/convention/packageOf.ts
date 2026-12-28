import type { FilePath } from "dalbo-facts";

/** Which package a file is in (slice-023f). */

/** Files made to fail a check are nobody's code, and nobody's tests. */
export const FIXTURE = /(?:^|\/)fixtures\//u;

/** Whether a path is in a folder, or in one under it. */
export const isIn = (folder: FilePath, path: FilePath): ReturnType<FilePath["startsWith"]> =>
  folder === "." || path.startsWith(`${folder}/`);

/** The package a file is in: the deepest of those that hold it. */
export const packageOf = (folders: readonly FilePath[], path: FilePath): FilePath | undefined =>
  folders
    .filter((folder) => isIn(folder, path))
    .toSorted((one, other) => other.length - one.length)
    .at(0);
