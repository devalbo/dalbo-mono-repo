import { GIT, PRINCIPLES, type Rows } from "./sources.ts";

/** Which repo it is, and what its branches are and have been. */
const BRANCHES: Rows = {
  "which-repo": {
    inFull: "A whole clone, and a worktree of the same beginning, are the same repo",
    leftOut:
      "By git it's another in a clone cut short, in a worktree whose branch has a beginning of its own, and once an older history is merged in (item 400).",
    from: [GIT.firstCommits],
    neededBy: ["every-read", "every-write"],
  },
  "short-is-said": {
    inFull: "A clone that hasn't all its history says so",
    leftOut: null,
    from: [GIT.cutShort],
    neededBy: ["lists-held", "commit-messages"],
  },
  "no-branch-is-no-failure": {
    inFull:
      "A branch that isn't there is said not to be, and a tag of its name is never taken for it",
    leftOut: "Nothing is fetched, so what's shared is as it was last heard of.",
    from: [GIT.refByItsName],
    neededBy: ["slice-start", "view-conflicts"],
  },
  "own-line": {
    inFull: "A branch's own line has each merge as one step, with all it brought",
    leftOut: null,
    from: [GIT.firstParents],
    neededBy: ["tests-kept"],
  },
  "parted-where": {
    inFull:
      "Where two lines parted is found, with what's being merged taken as merged, and none is said where they never met",
    leftOut: null,
    from: [GIT.commonAncestor],
    neededBy: ["quick", "lists-held"],
  },
  "been-at": {
    inFull: "A branch has been at its own commits, and never at one that only a merge brought",
    leftOut: null,
    from: [GIT.firstParents],
    neededBy: ["facts-migrate", "slice-start"],
  },
};

/** And what's in its commits. */
const COMMITTED: Rows = {
  "all-that-was-said": {
    inFull:
      "Every commit that one has and another hasn't is given, with all it says, whatever a person's settings",
    leftOut: null,
    from: [GIT.allItSays],
    neededBy: ["commit-messages"],
  },
  "as-committed": {
    inFull: "A file at a commit is as it was committed, whatever has been put in its place since",
    leftOut: null,
    from: [GIT.neverReplaced],
    neededBy: ["slice-start", "slice-plan"],
  },
  "texts-in-order": {
    inFull:
      "Files at a commit are given in the order asked, and one that wasn't there is said not to be",
    leftOut: null,
    from: [GIT.inOrder],
    neededBy: ["slice-start", "lists-held"],
  },
  "ever-held": {
    inFull: "Words that a file ever had are found, those that only a merge brought too",
    leftOut: "It's of the file by the name it has now: what it had under another isn't looked in.",
    from: [GIT.occurrences],
    neededBy: ["lists-held"],
  },
  "not-there-is-said": {
    inFull: "A commit that isn't here is refused by its name",
    leftOut: null,
    from: [PRINCIPLES.failLoudly],
    neededBy: ["slice-start"],
  },
};

/** What's said of what's committed. */
export const HISTORY: Rows = { ...BRANCHES, ...COMMITTED };
