import { GIT, type Rows } from "./sources.ts";

/** What's said of a merge that has stopped. */
export const CONFLICTS: Rows = {
  "each-side-given": {
    inFull:
      "A file in conflict is given as it was and as each side has it, by the name each side has for it",
    leftOut: "One that a side hasn't is named, with nothing to merge by line.",
    from: [GIT.threeStages],
    neededBy: ["imports-by-name"],
  },
  "settled-by-line": {
    inFull:
      "Changes to lines apart from each other are settled, and changes to one line, or to neighbours, are left in conflict, marked",
    leftOut: null,
    from: [GIT.conflictsLeft],
    neededBy: ["imports-by-name"],
  },
  "marked-as-it-stopped": {
    inFull:
      "A merge by line has the marks that a merge stopped in that folder has, but for the sides' names, whatever a person's settings",
    leftOut: "What a repo's `.gitattributes` says of one file isn't followed.",
    from: [GIT.marks],
    neededBy: ["imports-by-name"],
  },
};
