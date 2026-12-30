import { EVOLU, PRINCIPLES, type Rows, SQLITE } from "./sources.ts";

/** What every store guarantees, the one in memory too. */
export const EVERY_STORE: Rows = {
  "as-it-was-written": {
    inFull: "A fact of any kind comes back with every field as it was written",
    leftOut: null,
    from: [PRINCIPLES.localFirst, PRINCIPLES.validated],
    neededBy: ["every-read"],
  },
  "written-once": {
    inFull: "The same fact written twice is there once",
    leftOut: null,
    from: [PRINCIPLES.localFirst, SQLITE.onceOnly],
    neededBy: ["every-write"],
  },
  "same-id": {
    inFull: "The same fact by the same author has the same id in whichever store",
    leftOut: null,
    from: [PRINCIPLES.portable],
    neededBy: ["every-write", "facts-copy"],
  },
  "kept-as-given": {
    inFull:
      "A fact brought from another store, given to its author's own store, keeps its id, its author and its time, and one that's there already is left alone",
    leftOut:
      "Evolu refuses another author's row, on purpose, and so does a set with Evolu in it, where SQLite and the JSON store take one.",
    from: [PRINCIPLES.localFirst, SQLITE.onceOnly],
    neededBy: ["facts-copy", "facts-import"],
  },
  "one-each": {
    inFull: "The same words by two authors are two facts, each its author's",
    leftOut: null,
    from: [PRINCIPLES.localFirst],
    neededBy: ["every-write"],
  },
  "refused-changes-nothing": {
    inFull: "A write that's refused leaves the store as it was",
    leftOut:
      "A write that was done, in a command that then fails, is undone by SQLite alone, and the other two keep it, till the next write puts it back in SQLite. In a set that's together-or-told's.",
    from: [PRINCIPLES.failLoudly, SQLITE.allOrNone, EVOLU.undone],
    neededBy: ["every-write"],
  },
  "one-moment": {
    inFull: "What's read together is as it was at one moment, never half of a write",
    leftOut:
      "It's of what's read together, by readTogether: two lists asked for one after the other promise nothing. And Evolu's read transaction is ended by an I/O error.",
    from: [PRINCIPLES.faultsShown, SQLITE.oneMoment, EVOLU.readTogether],
    neededBy: ["every-read"],
  },
  "every-fact-once": {
    inFull: "Every fact the store holds is given once, whoever wrote it",
    leftOut: null,
    from: [PRINCIPLES.localFirst],
    neededBy: ["facts-export"],
  },
};
