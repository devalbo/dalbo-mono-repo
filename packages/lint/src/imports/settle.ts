import { byName } from "./byName.ts";
import type { InConflict, Settle } from "./importsByName.contract.ts";

/** One file a merge left in conflict, each of its versions written by name and those merged (slice-051, Design 5). */

type Version = InConflict["base"];

/** Whether each version can be read: the command asks first, and leaves one that can't as git left it. */
export const isReadable = ({ base, ours, theirs }: InConflict): boolean =>
  [base, ours, theirs].every(({ path, text }) => byName(path, text) !== null);

/** A version's text by name; as it was where it can't be read. */
const textOf = ({ path, text }: Version) => byName(path, text)?.text ?? text;

export const settle: Settle = ({ base, ours, theirs }, mergeFile) =>
  mergeFile(textOf(ours), textOf(base), textOf(theirs));
