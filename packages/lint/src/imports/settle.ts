import type { ByName, InConflict, Settle } from "./importsByName.contract.ts";

/** One file a merge left in conflict, each of its versions written by name and those merged (slice-051, Design 5). */

/** Null where one of its versions doesn't parse. */
export type SettledBy = (
  byName: ByName,
  file: InConflict,
  mergeFile: Parameters<Settle>[1],
) => ReturnType<Settle> | null;

export const settledBy: SettledBy = (byName, { base, ours, theirs }, mergeFile) => {
  const from = byName(base.path, base.text);
  const mine = byName(ours.path, ours.text);
  const other = byName(theirs.path, theirs.text);
  return from === null || mine === null || other === null
    ? null
    : mergeFile(mine.text, from.text, other.text);
};
