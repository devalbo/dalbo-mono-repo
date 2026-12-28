const holder = {
  process: 4711,
  clanker: "cl-rp1",
  command: "sliks tx",
  since: "2026-12-27T21:00:00.000Z",
};
/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  holderSchema: {
    takes: [holder, { ...holder, clanker: null }],
    refuses: [{ ...holder, process: 0 }, { ...holder, words: "--to cl-ops1" }, {}],
  },
  seenHoldingSchema: {
    takes: [{ beside: "folder", holder, seenForMs: 0 }],
    refuses: [
      { holder, seenForMs: 0 },
      { beside: "folder", holder },
    ],
  },
  waitSeenSchema: {
    takes: [{ lock: "sqlite", waitedMs: 10_000, seen: [] }],
    refuses: [{ lock: "mine", waitedMs: 1, seen: [] }],
  },
};
