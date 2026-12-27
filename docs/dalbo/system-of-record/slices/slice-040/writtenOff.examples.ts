/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  writtenOffSchema: {
    takes: [
      { file: "tests/unit/a.test.ts", test: "a > b", mode: "todo", tags: [] },
      {
        file: "tests/unit/a.test.ts",
        test: "a > b",
        mode: "skip",
        tags: ["blocked-by:slice-002e"],
      },
    ],
    refuses: [{ file: "tests/unit/a.test.ts", test: "a > b", mode: "only", tags: [] }],
  },
};
