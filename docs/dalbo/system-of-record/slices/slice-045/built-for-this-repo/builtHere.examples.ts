const one = "4e351943c0e1-20261227T140501123Z";
/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  buildNameSchema: {
    takes: [one],
    refuses: [
      "4e351943c0e1",
      "4e351943c0e1-20261227",
      "4E351943C0E1-20261227T140501123Z",
      "../dist",
    ],
  },
  builtForSchema: {
    takes: [{ is: "everyone" }, { is: "these", agents: ["cl-ops1"] }],
    refuses: [{ is: "these", agents: [] }, { is: "nobody" }, { is: "everyone", agents: [] }, {}],
  },
  inUseSchema: {
    takes: [
      { builds: [one], left: [] },
      { builds: [one], left: [{ name: one, at: "2026-12-27T15:00:00.000Z" }] },
      { builds: [one, one, one], left: [] },
    ],
    refuses: [
      { builds: [], left: [] },
      { builds: [one] },
      { builds: [one, one, one, one], left: [] },
      { builds: ["node_modules"], left: [] },
      { builds: [one], left: [one] },
      {},
    ],
  },
};
