const migration = { name: "20261222200353_facts", hash: "a".repeat(64) };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  lineAtSchema: {
    takes: [{ log: "store/days/2026-12-28.log.jsonl", line: 3 }],
    refuses: [{ log: "store/days/2026-12-28.log.jsonl", line: 0 }, { line: 3 }],
  },
  migrationSchema: {
    takes: [migration],
    refuses: [{ name: migration.name }, { ...migration, hash: "a" }],
  },
  listFoundSchema: {
    takes: [{ is: "no-file" }, { is: "none" }, { is: "list", migrations: [migration] }],
    refuses: [
      { is: "list", migrations: [] },
      { is: "unreadable", why: "file is not a database" },
    ],
  },
  syncsAtSchema: { takes: ["ws://127.0.0.1:4000"], refuses: [""] },
  goneRowSchema: {
    takes: [{ type: "slikWritten", id: "aaaaaaaaaaaaaaaaaaaaaa" }],
    refuses: [{ id: "aaaaaaaaaaaaaaaaaaaaaa" }, { type: "slikWritten" }],
  },
};
