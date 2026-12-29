const holder = {
  process: 4711,
  clanker: "cl-rp1",
  command: "sliks tx",
  since: "2026-12-27T21:00:00.000Z",
};
const since = "2026-12-27T21:00:00.000Z";
const computer = { load: 110.4, cores: 14, diskWriteMs: 5 };
const step = { step: "sqlite commit", inside: null, times: 1, ms: 40, ended: true, through: null };
const hold = {
  lock: "sqlite",
  since,
  ended: true,
  ms: 417,
  waitedInsideMs: 0,
  steps: [step],
  inNoStepMs: 119,
};
const row = { type: "measured", author: "cl-vk7", at: since, dalbo: null };
const fault = {
  stores: ["sqlite"],
  problem: { is: "sqlite", number: 1811 },
  message: "SQLite error 1811: a trigger refused the row",
};
const report = {
  at: "2026-12-27T21:00:10.000Z",
  firstToldAt: null,
  process: 4712,
  clanker: null,
  command: "label",
  dalbo: "0".repeat(40),
  ended: true,
  troubles: [{ is: "lock-refused", lock: "folder" }],
  tookMs: 10_120,
  waits: [
    { lock: "folder", waitedMs: 10_020, seen: [{ beside: "folder", holder, seenForMs: 9800 }] },
  ],
  holds: [hold],
  outside: [{ ...step, step: "sqlite readTogether", through: 60_000 }],
  outsideInNoStepMs: 12,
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
const WHERE = { is: "database", of: "cl-rp1", making: false };
const WRITING = {
  rows: [{ type: "sliceState", many: 1 }],
  stores: [
    { store: "jsonl-fs", lacked: 1, has: "not-kept" },
    { store: "sqlite", lacked: 1, has: "not-kept" },
  ],
};

export const EXAMPLES = {
  longestSchema: {
    takes: [
      { is: "ms", ownMs: 15_000, holdMs: 2000, why: "over the slowest kept" },
      { is: "none", holdMs: 2000, why: "as long as what it's given" },
    ],
    refuses: [
      { is: "ms", ownMs: 15_000, holdMs: 2000 },
      { is: "none", why: "no longest hold" },
      {},
    ],
  },
  rowAtFaultSchema: { takes: [row], refuses: [{ ...row, words: "text" }] },
  storeProblemSchema: {
    takes: [
      fault.problem,
      { is: "file", code: "ENOSPC" },
      { is: "log-line", log: "store/slices.jsonl", line: 12 },
      { is: "differ", facts: 3 },
      { is: "other", name: "TypeError" },
    ],
    refuses: [{ is: "sqlite" }, { is: "other", name: "TypeError", said: "a message" }],
  },
  troubleSchema: {
    takes: [
      { is: "too-slow", ownMs: 16_000 },
      { is: "waited-long", lock: "pages", ms: 6000 },
      { is: "lock-refused", lock: "sqlite" },
      { is: "store-fault", code: "STORE_WRITE_FAILED", ...fault, row },
      {
        is: "store-fault",
        code: "STORE_UNREADABLE",
        stores: ["jsonl-fs"],
        problem: { is: "log-line", log: "store/slices.jsonl", line: 12 },
        message: "line 12 of store/slices.jsonl is no fact",
        row: null,
      },
      {
        is: "store-fault",
        code: "STORE_PARITY",
        stores: ["sqlite", "evolu"],
        problem: { is: "differ", facts: 3 },
        message: "3 facts differ",
        row: null,
      },
      {
        is: "unknown-error",
        name: "SyntaxError",
        code: null,
        sqliteNumber: null,
        where: ["src/sliks/tx.ts:40"],
      },
      { is: "nothing-left-to-wait-for" },
      {
        is: "store-fault",
        code: "STORE_WRITE_FAILED",
        ...fault,
        row,
        where: WHERE,
        writing: WRITING,
      },
    ],
    refuses: [
      { is: "store-fault", code: "VALUE_INVALID", ...fault, row: null },
      { is: "store-fault", code: "STORE_PARITY", ...fault, stores: ["parity"], row: null },
      { is: "store-fault", code: "STORE_UNREADABLE", ...fault, stores: [], row: null },
      { is: "store-fault", code: "STORE_UNREADABLE", ...fault, message: undefined, row: null },
      { is: "store-fault", code: "STORE_WRITE_FAILED", row },
      {
        is: "unknown-error",
        name: "SyntaxError",
        code: null,
        sqliteNumber: null,
        where: [],
        said: "a message",
      },
      { is: "ended-early" },
      { is: "slow" },
      { is: "lock-refused", lock: "pages" },
    ],
  },
  stepSchema: {
    takes: [
      step,
      { ...step, ended: false },
      { ...step, through: 5000 },
      { ...step, inside: "sqlite writeHeld" },
    ],
    refuses: [
      { ...step, times: 0 },
      { ...step, ended: undefined },
    ],
  },
  holdSchema: {
    takes: [hold, { ...hold, ended: false }],
    refuses: [
      { ...hold, inNoStepMs: -1 },
      { ...hold, ended: undefined },
    ],
  },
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
    takes: [report, { ...report, ended: false, firstToldAt: report.at }],
    refuses: [
      { ...report, firstToldAt: undefined },
      { ...report, outsideInNoStepMs: undefined },
      { ...report, troubles: [] },
      { ...report, words: ["--to"] },
    ],
  },
};
