import { GIT, PRINCIPLES, type Rows } from "./sources.ts";

/** What dalbo makes through it. */
export const MAKES: Rows = {
  "start-is-whole": {
    inFull:
      "A slice's branch and folder are made with its plan in them, or it's said how far that got",
    leftOut: "What was made before it stopped stays.",
    from: [GIT.newFolder, PRINCIPLES.faultsShown],
    neededBy: ["slice-start"],
  },
  "only-what-was-named": {
    inFull:
      "A checkpoint commits the files it was given, and nothing else that's changed or not yet committed",
    leftOut:
      "What was put forward before it began is the command's to refuse, by the state it asks for first.",
    from: [GIT.asWritten, PRINCIPLES.commandsApart],
    neededBy: ["records-checkpoint"],
  },
  "trying-changes-nothing": {
    inFull:
      "Trying a merge changes no branch and no file, and nothing that's not yet committed",
    leftOut: null,
    from: [GIT.onlyTried],
    neededBy: ["view-conflicts"],
  },
};
