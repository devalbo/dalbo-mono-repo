const FOUND = {
  row: {
    type: "sliceAdded",
    id: "14a-evJl0Kz9OiZcZLOoZg",
    author: "cl-b",
    fields: { sliceName: "x" },
  },
  in: ["sqlite", "jsonl-fs"],
};
const KEPT = {
  format: 1,
  at: "2026-12-29T17:20:00.000Z",
  runner: "cl-b",
  migration: "20261222200353_facts",
  labelsBlob: "edd4f3a3233fe20730f729e954b3c0f47a926edc",
  to: [
    { store: "sqlite", version: "20261222200353_facts" },
    { store: "evolu", version: "20261222200353_facts" },
  ],
  lost: [],
  rows: [FOUND],
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  rowFoundSchema: {
    takes: [FOUND, { ...FOUND, in: ["evolu"] }],
    refuses: [
      { ...FOUND, in: [] },
      { ...FOUND, in: ["sqlite", "sqlite"] },
    ],
  },
  migrateKeptSchema: {
    takes: [KEPT, { ...KEPT, rows: [], lost: ["evolu"] }],
    refuses: [
      { ...KEPT, format: 2 },
      { ...KEPT, to: [] },
      { ...KEPT, to: [KEPT.to[0], KEPT.to[0]] },
      { ...KEPT, store: "sqlite" },
      { ...KEPT, lost: ["parity"] },
    ],
  },
};
