const AT = "put-aside/2026-12-28T17-40-12Z";
const RUNNING = {
  pid: 85_528,
  quietForSeconds: 4,
  stuck: false,
  who: "cl-ops1",
  what: "cl-ops1's check: dalbo, scenarios",
};
const RIGHT = {
  is: "put-right",
  was: { is: "nothing-found" },
  aside: AT,
  format: 1,
  usualTimes: "copied",
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  wasWrongSchema: {
    takes: [{ is: "nothing-found" }, { is: "not-sqlite", said: "file is not a database" }],
    refuses: [{ is: "not-readable" }],
  },
  stillRunningSchema: {
    takes: [RUNNING, { ...RUNNING, what: null, who: null, quietForSeconds: null, stuck: null }],
    refuses: [{ ...RUNNING, pid: 0 }],
  },
  keptAsideSchema: { takes: [AT], refuses: ["/Users/someone/put-aside/x", "../x"] },
  usualTimesSchema: { takes: ["copied", "not-known-here"], refuses: ["lost"] },
  resetEndedSchema: {
    takes: [
      RIGHT,
      { is: "refused", running: [RUNNING] },
      { is: "needs-newer", format: 3 },
      { is: "record-busy", aside: null },
      { is: "record-busy", aside: AT },
      { is: "another-did" },
    ],
    refuses: [
      { is: "refused", running: [] },
      { ...RIGHT, aside: null },
    ],
  },
};
