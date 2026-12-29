const ROW = { type: "sliceAdded", id: "14a-evJl0Kz9OiZcZLOoZg", author: "devalbo" };
const GOING = {
  is: "going",
  format: 1,
  name: "20261229t161900-3f9ab2c1",
  command: "slice add",
  by: "devalbo",
  at: "2026-12-29T16:19:00.000Z",
  process: 4242,
  dalbo: "6aed73c1394adde261e31c73e397e38067268b0b",
  rows: [ROW],
  into: ["jsonl-fs", "evolu", "sqlite"],
};
const ENDED = {
  ...GOING,
  is: "ended",
  lacking: [{ row: ROW, notIn: "evolu" }],
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  noteNameSchema: { takes: ["20261229t161900-3f9ab2c1"], refuses: ["", "../x", "a b", "short"] },
  notedRowSchema: {
    takes: [ROW, { ...ROW, author: null }],
    refuses: [
      { ...ROW, author: "" },
      { ...ROW, fact: {} },
    ],
  },
  noteSchema: {
    takes: [GOING, ENDED, { ...GOING, is: "finished" }],
    refuses: [
      { ...GOING, format: 2 },
      { ...GOING, rows: [] },
      { ...GOING, into: ["sqlite"] },
      { ...GOING, lacking: [] },
      { ...ENDED, lacking: [] },
      { ...ENDED, because: "refused" },
    ],
  },
  metSchema: {
    takes: [
      { is: "finished", note: GOING },
      { is: "finished-its-own", note: GOING },
      { is: "was-finished", note: { ...GOING, is: "finished" } },
      { is: "waits-for-its-author", note: ENDED },
      { is: "next-write-finishes", note: GOING },
    ],
    refuses: [{ is: "finished" }, { is: "stopped", note: GOING }],
  },
};
