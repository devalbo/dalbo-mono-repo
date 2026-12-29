import { PRINCIPLES, type Rows } from "./sources.ts";

/** What the stores guarantee of a set of them alone, in place of `kept-whole`: a dalbo stopped between two leaves the write in one. */
export const STORES_TOGETHER: Rows = {
  "together-or-told": {
    inFull:
      "If a write is stopped partway, by a kill or a failure, each store has it whole or not at all, and where they differ, the next to read those facts is told which lacks it",
    leftOut:
      "It doesn't put them right, which facts copy does; and a reader of other kinds of fact isn't told.",
    from: [
      {
        is: "devalbo",
        said: "the point of some of these integration tests is to ascertain parity",
        on: "2026-12-29",
      },
      PRINCIPLES.faultsShown,
    ],
    neededBy: ["every-write"],
  },
};
