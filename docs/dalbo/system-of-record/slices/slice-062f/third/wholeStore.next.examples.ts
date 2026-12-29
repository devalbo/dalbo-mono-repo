const ROW = { type: "sliceAdded", id: "14a-evJl0Kz9OiZcZLOoZg", author: "cl-b" };
const NOBODYS = { ...ROW, author: null };
const LEFT = { row: ROW, missingFrom: "evolu", why: "its-authors-to-copy" };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  rowOfASchema: {
    takes: [ROW, NOBODYS],
    refuses: [
      { ...ROW, author: "" },
      { ...ROW, fact: {} },
    ],
  },
  copiedSchema: {
    takes: [{ row: ROW, to: "sqlite" }],
    refuses: [
      { row: NOBODYS, to: "sqlite" },
      { row: ROW, to: "parity" },
    ],
  },
  leftSchema: {
    takes: [LEFT, { ...LEFT, row: NOBODYS, why: "has-no-author" }],
    refuses: [
      { ...LEFT, row: NOBODYS },
      { ...LEFT, why: "has-no-author" },
    ],
  },
  madeWholeSchema: {
    takes: [
      { is: "one" },
      { is: "several", made: ["sqlite"], copied: [{ row: ROW, to: "sqlite" }], left: [LEFT] },
      { is: "several", made: [], copied: [], left: [] },
    ],
    refuses: [
      { is: "one", copied: [] },
      { is: "several", copied: [], left: [] },
    ],
  },
  cantTakeWhySchema: { takes: ["its-author-isnt-here", "too-big"], refuses: ["lost"] },
  backupHoldsSchema: { takes: ["its-secrets"], refuses: ["evolu", ""] },
  saidOfUpSchema: { takes: ["authors"], refuses: ["sqlite", ""] },
};
