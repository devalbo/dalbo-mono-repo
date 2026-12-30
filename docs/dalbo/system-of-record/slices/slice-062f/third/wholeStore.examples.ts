const ROW = { type: "sliceAdded", id: "14a-evJl0Kz9OiZcZLOoZg", author: "cl-b" };
const NOBODYS = { ...ROW, author: null };
const FACT = { sliceId: "slice-014" };
const LEFT = { row: ROW, fact: FACT, missingFrom: "evolu", why: "its-authors-to-copy" };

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
    takes: [{ row: ROW, fact: FACT, to: "sqlite" }],
    refuses: [
      { row: NOBODYS, fact: FACT, to: "sqlite" },
      { row: ROW, to: "sqlite" },
      { row: ROW, fact: FACT, to: "parity" },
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
      {
        is: "several",
        made: ["sqlite"],
        copied: [{ row: ROW, fact: FACT, to: "sqlite" }],
        left: [LEFT],
      },
      { is: "several", made: [], copied: [], left: [] },
    ],
    refuses: [
      { is: "one", copied: [] },
      { is: "several", copied: [], left: [] },
    ],
  },
  cantTakeWhySchema: { takes: ["its-author-isnt-here", "too-big"], refuses: ["lost"] },
  backupHoldsSchema: { takes: ["its-facts", "its-secrets"], refuses: ["evolu", "nothing-kept"] },
  keptAtSchema: {
    takes: [
      { is: "in-the-folder", file: "dalbo-db.sqlite", beside: ["dalbo-db.sqlite-wal"] },
      { is: "in-the-folder", file: "dalbo-db-evolu", beside: [] },
      { is: "at-a-root", root: "/records/system-of-record" },
    ],
    refuses: [
      { is: "in-the-folder", file: "../dalbo-db.sqlite", beside: [] },
      { is: "in-the-folder", file: "dalbo-db.sqlite", beside: ["/tmp/dalbo-db.sqlite-wal"] },
      { is: "at-a-root", root: "" },
    ],
  },
};
