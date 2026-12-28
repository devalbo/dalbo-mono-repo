/** What each schema of the contract beside this takes and refuses. */
const RAN = {
  pid: 4242,
  beganAt: 1798443000000,
  endedAt: 1798443000412,
  waitingForLocksMs: 0,
  inProgramsMs: 31,
  inStoresMs: 280,
  ownWorkMs: 101,
  nothingToDoMs: 45,
  hadCoreMs: 340,
  wantedCoreMs: 27,
};
export const EXAMPLES = {
  clockMsSchema: { takes: [1798443000000], refuses: [0, -1, 1798443000000.25, "now"] },
  stepKindSchema: { takes: ["lock", "neither"], refuses: ["sqlite write"] },
  commandTimesSchema: {
    takes: [RAN],
    refuses: [{ ...RAN, inStoresMs: -1 }, { ...RAN, words: "slice add" }, {}],
  },
};
