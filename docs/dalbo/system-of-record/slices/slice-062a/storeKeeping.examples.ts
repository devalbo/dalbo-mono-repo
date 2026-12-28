const migration = { name: "20261222200353_facts", hash: "a".repeat(64) };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  migrationSchema: {
    takes: [migration],
    refuses: [{ name: migration.name }, { ...migration, hash: "a" }],
  },
  storeProblemSchema: {
    takes: [
      { is: "sqlite", number: 26 },
      { is: "file", code: "ENOSPC" },
      { is: "log-line", log: "store/slices.log.jsonl", line: 12 },
      { is: "differ", facts: 3 },
      { is: "other", name: "KeptChanging" },
    ],
    refuses: [{ is: "sqlite", number: 0 }, { is: "file" }, { is: "locked" }],
  },
  listFoundSchema: {
    takes: [
      { is: "no-file" },
      { is: "none" },
      { is: "list", migrations: [migration] },
      { is: "unreadable", why: "file is not a database", problem: { is: "sqlite", number: 26 } },
    ],
    refuses: [
      { is: "list", migrations: [] },
      { is: "unreadable" },
      { is: "unreadable", why: "file is not a database" },
    ],
  },
};
