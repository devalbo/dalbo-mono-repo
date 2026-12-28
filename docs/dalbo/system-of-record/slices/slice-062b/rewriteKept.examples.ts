const row = {
  type: "slikAnswers",
  id: "a".repeat(22),
  author: "cl-vk7",
  fields: { atTime: "2026-12-12T10:00:00.000Z" },
};
const kept = {
  format: 1,
  store: "evolu",
  runner: "cl-ops1",
  migration: "20261222200353_facts",
  labelsBlob: "b".repeat(40),
  rows: [row],
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  oldRowKeptSchema: { takes: [row, { ...row, author: null }], refuses: [{ ...row, id: "a" }] },
  rewriteKeptSchema: {
    takes: [kept],
    refuses: [
      { ...kept, rows: [] },
      { ...kept, format: 2 },
    ],
  },
};
