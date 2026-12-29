/** What of git needs Node itself: git started; a checkout's commit, read from git's own files with nothing started; and a stopped merge, whose texts git merges only as files. */
export { commitByFiles } from "#src/checkout.ts";
export { gitConflicts } from "#src/conflicts/mergedByLine.ts";
export { startsPrograms } from "#bin/startsPrograms.ts";
export type { Variables } from "#bin/startsPrograms.ts";
