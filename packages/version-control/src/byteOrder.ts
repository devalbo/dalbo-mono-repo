import type { FilePath } from "dalbo-facts";
import type { ChangedFile, CheckpointPath } from "./checkpoints.contract.ts";

/** Paths by the bytes of their UTF-8, whatever the computer's language: the order `History.filesAt` gives, and a checkpoint's. */

type Named = FilePath | ChangedFile | CheckpointPath;

const bytes = new TextEncoder();

/** A path as its UTF-8 bytes, a character each, so comparing them compares bytes. */
const bytesOf = (path: Named) => String.fromCodePoint(...bytes.encode(path));

/** Those of `items` by their paths, one of a path that's there twice. */
export const inByteOrderBy = <T>(
  items: Iterable<T>,
  pathOf: (item: T) => Named,
): readonly T[] => {
  const each = new Map(Array.from(items, (item) => [bytesOf(pathOf(item)), item]));
  return [...each]
    .toSorted(([one], [other]) => (one < other ? -1 : 1))
    .map(([, item]) => item);
};

/** Paths in byte order, each once. */
export const inByteOrder = <T extends Named>(paths: Iterable<T>): readonly T[] =>
  inByteOrderBy(paths, (path) => path);
