const NOTHING = { store: "evolu", has: "not-kept" };
const AGAIN = {
  stores: ["evolu"],
  where: { is: "database", of: "cl-rp1", making: false },
  left: [NOTHING, { store: "sqlite", has: "not-kept" }],
  after: { is: "run-again" },
};
const COPY = {
  stores: ["sqlite"],
  where: { is: "database", of: null, making: false },
  left: [
    { store: "sqlite", has: "not-kept" },
    { store: "evolu", has: "kept" },
  ],
  after: {
    is: "copy-over",
    since: "evolu took them, so copying them to sqlite completes the write",
  },
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  inStoreSchema: {
    takes: ["store/slices/slice-001/slice.log.jsonl"],
    refuses: ["/Users/a/x", "../x"],
  },
  whereSchema: {
    takes: [{ is: "evolu-folder" }, { is: "secret", of: null }],
    refuses: [{ is: "database" }, { is: "file", file: "/x" }],
  },
  keptInSchema: { takes: ["perhaps"], refuses: ["maybe"] },
  afterFailureSchema: {
    takes: [{ is: "run-again" }, COPY.after, { is: "look-first" }],
    refuses: [{ is: "copy-over" }, { is: "run-again", since: "it was" }],
  },
  writeFailedSchema: {
    takes: [AGAIN, COPY, { ...AGAIN, stores: ["evolu", "sqlite"], where: null }],
    refuses: [
      { ...AGAIN, stores: ["evolu", "sqlite"] },
      { ...AGAIN, left: [NOTHING, NOTHING] },
      { ...COPY, after: { is: "run-again" } },
      { ...AGAIN, left: [] },
    ],
  },
  ownWritesSchema: {
    takes: [
      { stores: ["sqlite"], pages: false },
      { stores: ["sqlite", "evolu", "jsonl-fs"], pages: true },
    ],
    refuses: [
      { stores: [], pages: false },
      { stores: ["sqlite"], lacks: [], pages: false },
    ],
  },
  writesToSchema: {
    takes: [{ stores: ["sqlite", "evolu", "jsonl-fs"], lacks: [], pages: true }],
    refuses: [
      { stores: [], lacks: [], pages: false },
      { stores: ["sqlite"], lacks: ["sqlite"], pages: false },
      { stores: ["parity"], lacks: [], pages: true },
    ],
  },
  copiedBySchema: { takes: ["its-author"], refuses: ["evolu"] },
};
