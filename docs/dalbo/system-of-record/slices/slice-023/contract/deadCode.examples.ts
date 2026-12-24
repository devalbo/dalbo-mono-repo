const found = {
  kind: "export",
  file: "packages/dalbo/src/words.ts",
  name: "plural",
  foundBy: "production",
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  deadCodeFoundSchema: {
    takes: [found, { ...found, kind: "file", name: null }],
    refuses: [
      { ...found, name: null },
      { ...found, kind: "file" },
      { ...found, kind: "member" },
    ],
  },
  deadCodeDailySchema: {
    takes: [{ knipVersion: "6.57.0", found: [] }],
    refuses: [{ knipVersion: "6", found: [found] }],
  },
};
