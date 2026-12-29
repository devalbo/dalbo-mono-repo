const ROW = {
  at: "packages/dalbo/src/adapters",
  till: "slice-062f",
  why: "it opens the stores",
};
const NAMING = {
  is: "value",
  file: "packages/dalbo/src/pages/render.ts",
  line: 12,
  named: "sqlite",
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  storeWordSchema: { takes: ["sqlite", "trio"], refuses: ["SQLite", "git", ""] },
  tillSchema: { takes: ["it-stays"], refuses: ["slice-062h", ""] },
  letBySchema: {
    takes: [ROW],
    refuses: [
      { ...ROW, why: "" },
      { ...ROW, at: "" },
      { at: ROW.at, till: ROW.till },
    ],
  },
  storeNamedTableSchema: { takes: [[ROW]], refuses: [[], [ROW, { ...ROW, why: "again" }]] },
  storeNamingSchema: {
    takes: [NAMING, { ...NAMING, is: "json-root", named: "jsonRoot" }],
    refuses: [
      { ...NAMING, line: 0 },
      { ...NAMING, is: "sentence" },
      { ...NAMING, named: "" },
    ],
  },
};
