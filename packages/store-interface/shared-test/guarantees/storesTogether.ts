import { PRINCIPLES, type Rows } from "./sources.ts";

/** What the stores guarantee of a set of them alone, in place of `kept-whole`: a dalbo stopped between two leaves the write in one. */
export const STORES_TOGETHER: Rows = {
  "together-or-told": {
    inFull:
      "If a write is stopped partway, by a kill or a failure, each store has it whole or not at all, the next to read those facts is given all of it, and the next write puts it in each store that lacks it",
    leftOut:
      "Where no note says so, or it can't be read, the next to read is told which store lacks it, and facts copy puts it right. A row that only its author's own dalbo can put in Evolu waits for that author's next write.",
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
