const KEPT_WHOLE = {
  inFull: "A write is kept whole or not at all, even if dalbo is killed partway",
  leftOut: "It doesn't say that a write that was refused is tried again.",
  from: [
    { is: "principle", named: "Fail loudly on the unexpected" },
    {
      is: "tool",
      tool: "SQLite",
      version: "3.54.1",
      says: "either all database changes within a single transaction occur or none of them occur",
      where: "https://sqlite.org/atomiccommit.html, 1",
    },
  ],
  neededBy: ["every-write"],
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  guaranteeNameSchema: {
    takes: ["store/kept-whole", "worker-pool/one-worker-each"],
    refuses: ["kept-whole", "store/", "Store/Kept"],
  },
  comesFromSchema: {
    takes: [
      { is: "devalbo", said: "yes", on: "2026-12-28" },
      { is: "only-tried", looked: "Evolu's source at 8.30.0, src/local-first/Db.ts" },
    ],
    refuses: [{ is: "tool", tool: "SQLite" }, { is: "only-tried" }],
  },
  neededBySchema: { takes: ["every-write", "facts-migrate"], refuses: ["facts migrate", ""] },
  guaranteeSchema: {
    takes: [KEPT_WHOLE, { ...KEPT_WHOLE, leftOut: null }],
    refuses: [
      { ...KEPT_WHOLE, from: [] },
      { ...KEPT_WHOLE, neededBy: [] },
      { ...KEPT_WHOLE, inFull: "" },
    ],
  },
  guaranteeFaultSchema: { takes: ["GUARANTEE_NOT_ALONE"], refuses: ["GUARANTEE_NOT_TRIED"] },
};
