import { PRINCIPLES, type Rows, SQLITE } from "./sources.ts";

/** What only some stores can do, and guarantee where they do. */
export const WHAT_SOME_OFFER: Rows = {
  "copied-whole": {
    inFull: "A copy made while others write opens, and has whole writes only",
    leftOut:
      "Each database is as of one moment, and where there's more than one, as Evolu has one an author, they may be of moments apart.",
    from: [PRINCIPLES.retiredOnPurpose, SQLITE.copied, SQLITE.copiedAsFiles],
    neededBy: ["facts-migrate"],
  },
  "knows-its-version": {
    inFull: "A store that keeps a list of its migrations says which it has had",
    leftOut: null,
    from: [PRINCIPLES.retiredOnPurpose],
    neededBy: ["every-read"],
  },
  "held-open": {
    inFull: "A write held open is undone if what's done meanwhile fails",
    leftOut: null,
    from: [PRINCIPLES.faultsShown, SQLITE.undoneUnlessCommitted],
    neededBy: ["every-write"],
  },
  "taken-back": {
    inFull: "A finished write can be taken back, and leaves the store as it was",
    leftOut: "It's taken back under the same hold of the store's lock, and not after.",
    from: [PRINCIPLES.faultsShown],
    neededBy: ["every-write"],
  },
  "pages-follow": {
    inFull:
      "Once a write is done, each page it touches says what the facts say, or is said to be behind and put right by the next write",
    leftOut: null,
    from: [PRINCIPLES.faultsShown],
    neededBy: ["pages-render", "every-write"],
  },
};
