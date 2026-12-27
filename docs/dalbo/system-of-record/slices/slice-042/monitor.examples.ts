const at = "2026-12-23T20:00:00.000Z";
const until = "2026-12-23T22:00:00.000Z";
const monitor = {
  id: "Ab3dE_9x",
  agent: "cl-vk7",
  startedAt: at,
  until,
  wakes: 5,
  woken: 1,
  lookedAt: at,
  state: { is: "working", since: at },
};
const timings = {
  lookEveryMs: 10_000,
  stopEveryMs: 1000,
  giveUpAfterMs: 300_000,
  lostAfterMs: 60_000,
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  monitorIdSchema: { takes: ["Ab3dE_9x"], refuses: ["", "Ab3dE_9", "Ab3dE/9x"] },
  monitorForSchema: {
    takes: ["1m", "45m", "2h", "24h", "1440m"],
    refuses: ["", "0m", "2", "90s", "25h", "1441m", "1.5h", "2h30m"],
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
    ],
  },
  monitorSchema: {
    takes: [monitor, { ...monitor, woken: 5 }],
    refuses: [
      { ...monitor, woken: 6 },
      { ...monitor, agent: "" },
    ],
  },
  monitorStopSchema: {
    takes: [{ id: "Ab3dE_9x", at, by: "devalbo", from: "stop-command" }],
    refuses: [{ id: "Ab3dE_9x", at, from: "stop-command" }],
  },
  monitorStandingSchema: { takes: ["waiting", "lost"], refuses: ["killed"] },
  monitorTimingsSchema: { takes: [timings], refuses: [{ ...timings, lookEveryMs: -1 }, {}] },
  monitorSectionSchema: {
    takes: [{ wakes: 1, ...timings }],
    refuses: [{ wakes: 0, ...timings }, { wakes: 1 }],
  },
  monitorFoundSchema: {
    takes: [
      { is: "asks", key: "cl-rv1/430" },
      { is: "receipt", key: "cl-albo1/1090 cl-vk7 seen" },
    ],
    refuses: [
      { is: "owed", key: "cl-rv1/430" },
      { is: "asks", key: "" },
    ],
  },
  monitorRefusalSchema: { takes: ["MONITOR_OPEN"], refuses: ["MONITOR_LOST"] },
};
