import { GIT, PRINCIPLES, type Rows } from "./sources.ts";

/** What's said of the folder worked in, as it is now. */
export const WORKING_FOLDER: Rows = {
  "files-once": {
    inFull: "Each file kept or new is given once, one in conflict too, and none that's ignored",
    leftOut: "One that's kept and is gone from the disk is among them: who asks looks.",
    from: [GIT.filesOnce],
    neededBy: ["secrets-scan", "test-tags"],
  },
  "changed-in-full": {
    inFull:
      "Every file that isn't as committed is named, a new one and both names of a moved one too, whatever a person's settings",
    leftOut: "It doesn't say which name was moved to which.",
    from: [GIT.everyNewFile, GIT.stableStatus, GIT.bothNames],
    neededBy: ["slice-start", "check"],
  },
  "lines-changed": {
    inFull:
      "Each line that's new, or beside one taken out, is named, and a file that's new or gone is said to be",
    leftOut:
      "Past a file's end, the line beside one taken out may be one it hasn't. A picture's lines, and those of anything else that isn't text, aren't told: it's all of it.",
    from: [GIT.changedLines, GIT.bothNames],
    neededBy: ["quick"],
  },
  "where-it-is": {
    inFull:
      "A folder is said to be on its branch, on a branch whose name we don't take, on none, or in no checkout",
    leftOut: null,
    from: [GIT.onNoBranch, PRINCIPLES.failLoudly],
    neededBy: ["check", "runs"],
  },
  "stopped-is-known": {
    inFull: "What isn't settled yet is known, as a merge, a pick or a revert that's stopped",
    leftOut:
      "A rebase that has stopped isn't asked about by itself: only where it leaves one of those.",
    from: [GIT.stoppedFiles],
    neededBy: ["commit-msg"],
  },
  "at-by-files": {
    inFull: "The commit a folder is at is the same read from the system's files as asked of it",
    leftOut: "Files that can't be read say no commit, and never why.",
    from: [GIT.packedAway],
    neededBy: ["every-read", "every-write"],
  },
  "path-as-written": {
    inFull: "A path is taken as it's written, whatever characters are in it",
    leftOut: null,
    from: [GIT.asWritten],
    neededBy: ["slice-start", "records-checkpoint"],
  },
};
