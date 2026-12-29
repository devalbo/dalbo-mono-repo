/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  listDiffersSchema: {
    takes: [
      { is: "missing", found: "no-file" },
      { is: "missing", found: "none" },
      {
        is: "unreadable",
        why: "file is not a database",
        problem: { is: "sqlite", number: 26 },
      },
    ],
    refuses: [
      { is: "missing" },
      { is: "missing", found: "list" },
      { is: "unreadable", why: "file is not a database" },
      { is: "older", missing: [] },
      { is: "diverged" },
    ],
  },
};
