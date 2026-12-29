/** What each schema of the contract beside this takes and refuses. */
const WHERE = { is: "database", of: "cl-rp1", making: false };
const WRITING = {
  rows: [{ type: "sliceState", many: 1 }],
  stores: [
    { store: "jsonl-fs", lacked: 1, has: "not-kept" },
    { store: "sqlite", lacked: 1, has: "not-kept" },
  ],
};

export const EXAMPLES = {
  whereSchema: {
    takes: [
      WHERE,
      { ...WHERE, of: null, making: true },
      { is: "file", file: "store/slices.jsonl" },
      { is: "secret", of: null },
      { is: "evolu-folder" },
    ],
    refuses: [
      { is: "database", of: "cl-rp1" },
      { is: "folder", file: "dalbo-db-evolu" },
    ],
  },
  inStoreSchema: {
    takes: ["store/slices.jsonl", "dalbo-db.sqlite"],
    refuses: [
      "/Users/someone/x.db",
      "../x",
      "store/../../x",
      "~/x",
      String.raw`C:\x`,
      "dalbo-db-evolu/dalbo-db-devalbo-mGM-VvyUlLUAt6uIUfmajw.db",
    ],
  },
  keptInSchema: { takes: ["kept", "perhaps"], refuses: ["undone"] },
  writingSchema: {
    takes: [WRITING],
    refuses: [
      { ...WRITING, rows: [] },
      { ...WRITING, stores: [WRITING.stores[0], WRITING.stores[0]] },
      { ...WRITING, stores: [{ ...WRITING.stores[0], lacked: 99 }] },
      { ...WRITING, stores: [{ ...WRITING.stores[0], lacked: undefined }] },
    ],
  },
};
