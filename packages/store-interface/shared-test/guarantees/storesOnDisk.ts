import { EVOLU, PRINCIPLES, type Rows, SQLITE } from "./sources.ts";

/** What every store that's kept on disk guarantees, as commands read and write it. */
const READ_AND_WRITTEN: Rows = {
  "kept-whole": {
    inFull: "A write is kept whole or not at all, even if dalbo is killed partway",
    leftOut:
      "A computer that loses its power isn't covered. Nor does it say that a write that was refused is tried again.",
    from: [PRINCIPLES.faultsShown, SQLITE.allOrNone, EVOLU.oneTransaction],
    neededBy: ["every-write"],
  },
  "kept-for-later": {
    inFull: "What was written is there when the store is opened again",
    leftOut: null,
    from: [PRINCIPLES.localFirst, SQLITE.lasting],
    neededBy: ["every-read"],
  },
  "others-seen": {
    inFull: "What one dalbo has written, another sees the next time it reads",
    leftOut:
      "It's of dalbos on one computer: what another computer wrote comes when its relay brings it.",
    from: [PRINCIPLES.localFirst, SQLITE.seenOnceCommitted],
    neededBy: ["every-read"],
  },
  "one-writer-at-a-time": {
    inFull: "Two dalbos that each read and then write never decide by the same reading",
    leftOut: null,
    from: [PRINCIPLES.faultsShown, SQLITE.oneWriter],
    neededBy: ["every-write"],
  },
  "waits-then-says": {
    inFull: "A dalbo that can't have the store waits, and then says so and has written nothing",
    leftOut:
      "Of SQLite with Evolu: a dalbo with Evolu alone open, by DALBO_STORE=evolu or facts copy, isn't waited for (item 205).",
    from: [PRINCIPLES.failLoudly, SQLITE.waits],
    neededBy: ["every-write"],
  },
  "trouble-names-the-store": {
    inFull:
      "A store that can't be read or written says which store it is and why, and is unchanged",
    leftOut: null,
    from: [PRINCIPLES.failLoudly, SQLITE.noDatabase],
    neededBy: ["every-read", "every-write"],
  },
};

/** And as it's made, and brought up to a newer dalbo. */
const LOOKED_AFTER: Rows = {
  "made-once": {
    inFull: "Two dalbos making the same store at once end with one, and neither fails",
    leftOut: null,
    from: [PRINCIPLES.faultsShown, SQLITE.oneWriter],
    neededBy: ["init"],
  },
  "made-after-a-stop": {
    inFull: "A store whose making was stopped partway is made whole by the next dalbo that asks",
    leftOut: null,
    from: [PRINCIPLES.faultsShown, SQLITE.allOrNone],
    neededBy: ["init"],
  },
  "looking-makes-nothing": {
    inFull: "Asking whether a store is there makes and changes nothing",
    leftOut: null,
    from: [PRINCIPLES.commandsApart],
    neededBy: ["every-read"],
  },
  "brought-up-keeps-all": {
    inFull: "A store brought up to a newer dalbo still has every fact it had",
    leftOut: null,
    from: [PRINCIPLES.retiredOnPurpose, PRINCIPLES.localFirst],
    neededBy: ["facts-migrate"],
  },
  "old-rows-as-they-were": {
    inFull: "An older dalbo's rows are given as they were written, before anything is changed",
    leftOut:
      "A write that was stopped partway is finished first, where the store does that as it opens, or its rows would be lost.",
    from: [PRINCIPLES.retiredOnPurpose],
    neededBy: ["facts-migrate"],
  },
  "rewritten-whole": {
    inFull:
      "Old rows are written again whole, and where that was stopped, the same asked again ends the same",
    leftOut: "It's all or none in each database, and Evolu has one an author.",
    from: [PRINCIPLES.retiredOnPurpose, SQLITE.allOrNone, EVOLU.oneTransaction],
    neededBy: ["facts-migrate"],
  },
};

export const STORES_ON_DISK: Rows = { ...READ_AND_WRITTEN, ...LOOKED_AFTER };
