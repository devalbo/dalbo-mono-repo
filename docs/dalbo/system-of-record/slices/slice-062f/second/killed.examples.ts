const DALBO = "6aed73c1394adde261e31c73e397e38067268b0b";
const LEFT = { lock: "folder", since: "2026-12-29T16:19:00.000Z" };
const WRITING = {
  at: "2026-12-29T16:19:00.100Z",
  dalbo: DALBO,
  rows: [{ type: "sliceAdded", many: 1 }],
  into: ["jsonl-fs", "sqlite"],
  settled: null,
};
const SETTLED = { had: ["jsonl-fs"], by: "cl-b", at: "2026-12-29T16:20:00.000Z" };
const KILLED = {
  is: "killed",
  process: 4242,
  clanker: "cl-a",
  command: "slice add",
  locks: [LEFT],
  writing: WRITING,
  found: {
    at: "2026-12-29T16:20:00.000Z",
    process: 4243,
    clanker: null,
    command: "poll",
    dalbo: DALBO,
  },
  inWords: "cl-a's `slice add` ended with the folder's lock",
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  lockLeftSchema: {
    takes: [LEFT, { ...LEFT, lock: "pages" }, { ...LEFT, lock: "sqlite" }],
    refuses: [{ ...LEFT, lock: "evolu" }, { lock: "folder" }],
  },
  wasWritingSchema: {
    takes: [
      WRITING,
      { ...WRITING, settled: SETTLED },
      { ...WRITING, settled: { ...SETTLED, had: [] } },
    ],
    refuses: [
      { ...WRITING, rows: [] },
      { ...WRITING, into: ["sqlite"] },
      { ...WRITING, rows: [{ type: "sliceAdded", many: 0 }] },
    ],
  },
  killedReportSchema: {
    takes: [
      KILLED,
      { ...KILLED, writing: null, clanker: null },
      { ...KILLED, locks: [LEFT, { ...LEFT, lock: "pages" }] },
    ],
    refuses: [
      { ...KILLED, locks: [] },
      { ...KILLED, locks: [LEFT, LEFT] },
      { ...KILLED, tookMs: 5 },
    ],
  },
  killedRowSchema: {
    takes: [{ command: "poll", reports: 2, latest: "trouble/2026-12-29T16-19-00.000Z-4242.json" }],
    refuses: [{ command: "poll", reports: 0, latest: "a.json" }],
  },
};
