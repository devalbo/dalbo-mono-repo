const holder = {
  process: 4711,
  clanker: "cl-rp1",
  command: "sliks tx",
  since: "2026-12-27T21:00:00.000Z",
};
const since = "2026-12-27T21:00:00.000Z";
const computer = { load: 110.4, cores: 14, diskWriteMs: 5 };
const step = { step: "sqlite commit", inside: null, times: 1, ms: 40, through: null };
const hold = { lock: "sqlite", since, ms: 417, waitedInsideMs: 0, steps: [step], inNoStepMs: 119 };
const row = { type: "measured", author: "cl-vk7", at: since, dalbo: null };
const report = {
  at: "2026-12-27T21:00:10.000Z",
  process: 4712,
  clanker: null,
  command: "label",
  dalbo: "0".repeat(40),
  ended: true,
  troubles: [{ is: "lock-refused", lock: "folder" }],
  tookMs: 10_120,
  waits: [
    { lock: "folder", waitedMs: 10_020, seen: [{ beside: "folder", holder, seenForMs: 9_800 }] },
  ],
  holds: [hold],
  outside: [{ ...step, step: "sqlite readTogether", through: 60_000 }],
  computer,
};
const added = {
  trouble: "lock-refused",
  command: "label",
  reports: 3,
  longestMs: 10_020,
  heldMost: "cl-rp1",
  heldMostBy: "poll",
  worst: "trouble/a.json",
};
/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  longestSchema: {
    takes: [
      { is: "ms", ownMs: 15_000, holdMs: 2_000, why: "over the slowest kept" },
      { is: "none", holdMs: 2_000, why: "as long as what it's given" },
    ],
    refuses: [
      { is: "ms", ownMs: 15_000, holdMs: 2_000 },
      { is: "none", why: "no longest hold" },
      {},
    ],
  },
  rowAtFaultSchema: { takes: [row], refuses: [{ ...row, words: "text" }] },
  troubleSchema: {
    takes: [
      { is: "too-slow", ownMs: 16_000 },
      { is: "waited-long", lock: "pages", ms: 6_000 },
      { is: "lock-refused", lock: "sqlite" },
      { is: "store-fault", code: "STORE_WRITE_FAILED", row },
      { is: "unknown-error", name: "SyntaxError", code: null, where: ["src/sliks/tx.ts:40"] },
      { is: "ended-early" },
    ],
    refuses: [
      { is: "store-fault", code: "VALUE_INVALID", row: null },
      { is: "unknown-error", name: "SyntaxError", code: null, where: [], said: "a message" },
      { is: "slow" },
      { is: "lock-refused", lock: "pages" },
    ],
  },
  stepSchema: {
    takes: [step, { ...step, through: 5_000 }, { ...step, inside: "sqlite writeHeld" }],
    refuses: [{ ...step, times: 0 }],
  },
  holdSchema: { takes: [hold], refuses: [{ ...hold, inNoStepMs: -1 }] },
  troubleRowSchema: {
    takes: [added, { ...added, heldMost: null, heldMostBy: null }],
    refuses: [{}],
  },
  troubleAddedUpSchema: {
    takes: [
      { rows: [added], notRead: 0 },
      { rows: [], notRead: 2 },
    ],
    refuses: [{ rows: [] }, { rows: [], notRead: -1 }],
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
