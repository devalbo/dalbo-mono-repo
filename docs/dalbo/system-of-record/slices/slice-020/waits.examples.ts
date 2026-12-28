/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  waitedForSchema: {
    takes: [
      { kind: "slice", slice: "slice-031" },
      { kind: "message", slik: "AAAAAAAAAAAAAAAAAAAAAA" },
    ],
    refuses: [
      { kind: "slice", slik: "AAAAAAAAAAAAAAAAAAAAAA" },
      { kind: "slice", slice: "31" },
    ],
  },
  waitSchema: {
    takes: [
      {
        link: "AAAAAAAAAAAAAAAAAAAAAA",
        slice: "slice-020",
        waitsFor: { kind: "slice", slice: "slice-031" },
        because: null,
        through: null,
        stands: "not-yet",
        state: "building",
      },
    ],
    refuses: [
      {
        link: "AAAAAAAAAAAAAAAAAAAAAA",
        slice: "slice-020",
        waitsFor: { kind: "slice", slice: "slice-031" },
        because: null,
        through: null,
        stands: "late",
        state: null,
      },
    ],
  },
  loopStepSchema: {
    takes: [{ from: "slice-001", to: "slice-002", by: "link" }],
    refuses: [{ from: "slice-001", to: "slice-002", by: "part" }],
  },
  readySchema: {
    takes: [{ slice: "slice-020", waiting: 0, parts: { is: "all-ended" } }],
    refuses: [
      { slice: "slice-020", waiting: 0, partsOpen: 0, everyPartEnded: true },
      { slice: "slice-020", waiting: -1, parts: { is: "none" } },
    ],
  },
};
