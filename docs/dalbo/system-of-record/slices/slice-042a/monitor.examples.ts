const at = "2026-12-23T20:00:00.000Z";
const until = "2026-12-23T22:00:00.000Z";
const blob = "a89ef36364351203a83a4e9044a8b5f2e256e72d";
const wake = {
  at,
  by: ["cl-rv1/430"],
  prompt: blob,
  printedAt: at,
};
const looks = { made: 12, refused: 2, refusedNow: 0, tookMs: 900, longestMs: 140 };
const monitor = {
  id: "Ab3dE_9x",
  agent: "cl-vk7",
  startedAt: at,
  until,
  wakes: 5,
  woken: 1,
  lookedAt: at,
  looks,
  wokenBy: [wake],
  state: { is: "working", since: at },
};
const timings = {
  lookEveryMs: 10_000,
  stopEveryMs: 1000,
  lostAfterLooks: 6,
  giveUpAfterLooks: 30,
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  messageToSchema: {
    takes: [{ key: "cl-rv1/430", seen: false, asks: true, replacesOneOwed: false }],
    refuses: [{ key: "cl-rv1/430", seen: false, asks: true }, {}],
  },
  monitorIdSchema: { takes: ["Ab3dE_9x"], refuses: ["", "Ab3dE_9", "Ab3dE/9x"] },
  monitorForSchema: {
    takes: ["5s", "90s", "86400s", "1m", "45m", "2h", "24h", "1440m"],
    refuses: ["", "0m", "2", "86401s", "25h", "1441m", "1.5h", "2h30m"],
  },
  wakesSchema: { takes: [1, 5, 100], refuses: [0, 1.5, 101] },
  wokenSchema: { takes: [0, 3], refuses: [-1] },
  monitorStateSchema: {
    takes: [
      { is: "waiting", since: at },
      { is: "working", since: at },
      { is: "ended", at, how: "time-up" },
    ],
    refuses: [
      { is: "stopped", at },
      { is: "ended", at },
      { is: "ended", at, how: "last-wake" },
    ],
  },
  monitorSchema: {
    takes: [
      monitor,
      { ...monitor, woken: 0, wokenBy: [] },
      { ...monitor, wokenBy: [wake, { ...wake, printedAt: null }] },
    ],
    refuses: [
      { ...monitor, wakes: 1, woken: 2, wokenBy: [wake, wake] },
      { ...monitor, woken: 2 },
      {
        ...monitor,
        wokenBy: [wake, { ...wake, printedAt: null }, { ...wake, printedAt: null }],
      },
      { ...monitor, agent: "" },
    ],
  },
  monitorStopSchema: {
    takes: [
      { id: "Ab3dE_9x", at, by: "devalbo", askedBy: null, from: "stop-command" },
      { id: "Ab3dE_9x", at, by: "cl-ops1", askedBy: "devalbo", from: "stop-command" },
      { id: "Ab3dE_9x", at, by: "cl-vk7", askedBy: null, from: "gave-way" },
    ],
    refuses: [{ id: "Ab3dE_9x", at, from: "stop-command" }],
  },
  monitorStandingSchema: { takes: ["waiting", "lost"], refuses: ["killed"] },
  monitorTimingsSchema: {
    takes: [timings],
    refuses: [
      { ...timings, lookEveryMs: 0 },
      { ...timings, lostAfterLooks: 1 },
      { ...timings, giveUpAfterLooks: 0 },
      {},
    ],
  },
  foundKeySchema: { takes: ["cl-rv1/430 2026-12-24T00:27:22.000Z finding"], refuses: [""] },
  monitorWakeSchema: {
    takes: [wake, { ...wake, printedAt: null }],
    refuses: [
      { ...wake, by: [] },
      { ...wake, prompt: "the prompt" },
    ],
  },
  monitorLooksSchema: {
    takes: [looks],
    refuses: [
      { ...looks, refused: 13 },
      { ...looks, refusedNow: 3 },
    ],
  },
  wakePlaceSchema: { takes: ["next"], refuses: ["message"] },
  templateTextSchema: { takes: ["Then: {{next}}"], refuses: [""] },
  filledTextSchema: { takes: ["", "till 22:00 UTC"], refuses: [22] },
  templateFaultSchema: {
    takes: [{ is: "place-missing", place: "next" }],
    refuses: [{ is: "place-missing" }],
  },
  monitorSectionSchema: {
    takes: [{ maxWakes: 1, ...timings }],
    refuses: [{ maxWakes: 0, ...timings }, { maxWakes: 1 }, { wakes: 1, ...timings }],
  },
  monitorFoundSchema: {
    takes: [
      { is: "asks", key: "cl-rv1/430" },
      { is: "message", key: "cl-vk7/388" },
      { is: "receipt", key: "cl-albo1/1090 cl-vk7 seen" },
    ],
    refuses: [
      { is: "owed", key: "cl-rv1/430" },
      { is: "asks", key: "" },
    ],
  },
  monitorRefusalSchema: { takes: ["MONITOR_OPEN", "MONITOR_NOT_YOURS"], refuses: ["MONITOR_LOST"] },
};
