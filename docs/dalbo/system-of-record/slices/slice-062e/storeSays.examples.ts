const SQLITE = { shown: "sqlite" };
const EVOLU = { shown: "evolu" };
const JSON_STORE = { shown: "jsonl-fs" };
const PARITY = { shown: "parity" };
const NOTHING = { store: EVOLU, has: "not-kept" };
const AGAIN = {
  stores: [EVOLU],
  where: { is: "database", of: "cl-rp1", making: false },
  left: [NOTHING, { store: SQLITE, has: "not-kept" }],
  after: { is: "run-again" },
};
const COPY = {
  stores: [SQLITE],
  where: { is: "database", of: null, making: false },
  left: [
    { store: SQLITE, has: "not-kept" },
    { store: EVOLU, has: "kept" },
  ],
  after: {
    is: "copy-over",
    since: "evolu took them, so copying them to sqlite completes the write",
  },
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  storeNamedSchema: { takes: [SQLITE, JSON_STORE], refuses: ["sqlite", PARITY, {}] },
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
    takes: [AGAIN, COPY, { ...AGAIN, stores: [EVOLU, SQLITE], where: null }],
    refuses: [
      { ...AGAIN, stores: [EVOLU, SQLITE] },
      { ...AGAIN, left: [NOTHING, NOTHING] },
      { ...COPY, after: { is: "run-again" } },
      { ...AGAIN, left: [] },
    ],
  },
  ownWritesSchema: {
    takes: [
      { stores: [SQLITE], pages: false },
      { stores: [SQLITE, EVOLU, JSON_STORE], pages: true },
    ],
    refuses: [
      { stores: [], pages: false },
      { stores: [SQLITE], lacks: [], pages: false },
    ],
  },
  writesToSchema: {
    takes: [{ stores: [SQLITE, EVOLU, JSON_STORE], lacks: [], pages: true }],
    refuses: [
      { stores: [], lacks: [], pages: false },
      { stores: [SQLITE], lacks: [SQLITE], pages: false },
      { stores: [PARITY], lacks: [], pages: true },
    ],
  },
  copiedBySchema: { takes: ["its-author"], refuses: ["evolu"] },
};
