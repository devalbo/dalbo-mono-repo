/** What of git needs Node itself: a checkout's commit, read from git's own files with nothing started; and a stopped merge, whose texts git merges only as files. */
export { commitByFiles } from "./checkout.ts";
export { gitConflicts } from "#src/conflicts/mergedByLine.ts";
