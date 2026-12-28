const holder = {
  process: 4711,
  clanker: "cl-rp1",
  command: "sliks tx",
  since: "2026-12-27T21:00:00.000Z",
};
const computer = { load: 110.4, cores: 14, freeMemory: 2_000_000_000, diskWriteMs: 5 };
const report = {
  at: "2026-12-27T21:00:10.000Z",
  process: 4712,
  clanker: null,
  command: "label",
  dalbo: "0".repeat(40),
  ended: true,
  troubles: [{ is: "lock-refused", lock: "folder" }],
  tookMs: 10_120,
  waits: [{ lock: "folder", waitedMs: 10_020, seen: [{ holder, seenForMs: 9_800 }] }],
  timings: ["folder lock wait  10020.0"],
  computer,
};
/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  holderSchema: {
    takes: [holder, { ...holder, clanker: null }],
    refuses: [{ ...holder, process: 0 }, { ...holder, words: "--to cl-ops1" }, {}],
  },
  seenHoldingSchema: { takes: [{ holder, seenForMs: 0 }], refuses: [{ holder }] },
  waitSeenSchema: {
    takes: [{ lock: "sqlite", waitedMs: 10_000, seen: [] }],
    refuses: [{ lock: "mine", waitedMs: 1, seen: [] }],
  },
  longestSchema: {
    takes: [
      { is: "ms", ownMs: 15_000, holdMs: 2_000, why: "over the slowest kept" },
      { is: "none", why: "runs till it's stopped" },
    ],
    refuses: [{ is: "ms", ownMs: 15_000, holdMs: 2_000 }, { is: "none" }, {}],
  },
  troubleSchema: {
    takes: [
      { is: "too-slow", ownMs: 16_000 },
      { is: "store-fault", code: "STORE_PARITY" },
    ],
    refuses: [{ is: "store-fault", code: "VALUE_INVALID" }, { is: "slow" }],
  },
  computerSchema: { takes: [computer, { ...computer, diskWriteMs: null }], refuses: [{}] },
  reportSchema: {
    takes: [report],
    refuses: [
      { ...report, troubles: [] },
      { ...report, words: ["--to"] },
    ],
  },
};
