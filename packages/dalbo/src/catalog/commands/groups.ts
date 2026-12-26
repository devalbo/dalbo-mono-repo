/** The groups of commands, each its first word (slice-016a, R12): data, checked by the catalog's schema at load. */
export const GROUPS = [
  {
    id: "slice",
    word: "slice",
    line: "a piece of work",
  },
  {
    id: "facts",
    word: "facts",
    line: "the facts themselves",
  },
  {
    id: "pages",
    word: "pages",
    line: "the pages rendered from the rows",
  },
  {
    id: "records",
    word: "records",
    line: "the store and its documents, kept in git",
  },
  {
    id: "sliks",
    word: "sliks",
    line: "messages: sent, taken in, owed, and what became of them",
    own: "sliks",
  },
  {
    id: "view",
    word: "view",
    line: "questions answered from the facts",
    own: "view",
  },
] as const;
