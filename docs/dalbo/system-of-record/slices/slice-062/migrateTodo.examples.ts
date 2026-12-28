const migration = { name: "20261222200353_facts", hash: "a".repeat(64) };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  migrateTodoSchema: {
    takes: [
      { is: "nothing" },
      { is: "bring-up", configFirst: null, missing: [], rowsFrom: { backupAt: migration } },
      {
        is: "bring-up",
        configFirst: migration,
        missing: [migration.name],
        rowsFrom: "the-file",
      },
      { is: "config-unknown", version: migration.name },
    ],
    refuses: [
      { is: "bring-up", missing: [], rowsFrom: "the-file" },
      { is: "bring-up", configFirst: null, missing: [], rowsFrom: "backup" },
      { is: "config-unknown" },
    ],
  },
};
