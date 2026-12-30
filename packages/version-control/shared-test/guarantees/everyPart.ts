import { GIT, PRINCIPLES, type Rows } from "./sources.ts";

/** What every question promises, whichever it is. */
export const EVERY_PART: Rows = {
  "asks-without-a-lock": {
    inFull: "Every question is answered while something else holds the repo",
    leftOut: "What dalbo makes through it takes the hold, and says when it can't.",
    from: [GIT.noLock],
    neededBy: ["every-read", "every-write"],
  },
  "asking-changes-nothing": {
    inFull: "Every question leaves each file, each branch and each recorded commit as it was",
    leftOut: "What a system notes of its own looking is its own affair.",
    from: [GIT.noLock, PRINCIPLES.commandsApart],
    neededBy: ["every-read"],
  },
  "failed-is-never-empty": {
    inFull:
      "A question that can't be answered is a failure in the system's own words, and never an empty answer",
    leftOut: "The commit read from the system's files is none where they can't be read.",
    from: [PRINCIPLES.failLoudly],
    neededBy: ["every-read", "every-write"],
  },
};
