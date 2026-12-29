/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  plannedCommandSchema: {
    takes: ["next", "slice link", "next --all"],
    refuses: ["", "Next", "next --", "dalbo  next"],
  },
  notBuiltThingSchema: {
    takes: [
      {
        is: "column",
        column: "WAITS FOR",
        broughtBy: { is: "slice", slice: "slice-020", added: "AAAAAAAAAAAAAAAAAAAAAA" },
      },
      { is: "command", command: "slice link", broughtBy: { is: "backlog-item", item: 7 } },
    ],
    refuses: [
      {
        is: "column",
        column: "OWNER",
        broughtBy: { is: "slice", slice: "slice-020", added: "AAAAAAAAAAAAAAAAAAAAAA" },
      },
      { is: "command", command: "next" },
    ],
  },
  notBuiltStandsSchema: { takes: ["not-here"], refuses: ["landed"] },
  stepFoundSchema: {
    takes: [
      { is: "cell", column: "ORDER", found: "not built" },
      { is: "answer", found: "" },
    ],
    refuses: [
      { is: "cell", found: "not built" },
      { is: "cell", column: "STATE", found: "-" },
    ],
  },
  waitingBySliceSchema: {
    takes: [{ slice: "slice-020", scenarios: 2 }],
    refuses: [{ slice: "slice-020", scenarios: 0 }],
  },
  namesToComeSchema: {
    takes: [{ slice: "slice-020", by: "not-built:slice-020" }],
    refuses: [{ slice: "020", by: "not-built:slice-020" }],
  },
};
