const ask = {
  named: "cl-albo1/95",
  askedOf: "devalbo",
  askedBy: "cl-albo1",
  kind: "decide",
  question: "slice-035 moved up?",
  askedOn: "2026-12-23",
  holdsUp: "its start, after slices 043 and 035",
};
const lacking = {
  named: "cl-albo1/95",
  askedOf: "devalbo",
  question: "slice-035 moved up?",
  lacks: ["Blocks"],
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  askKindSchema: { takes: ["do", "decide", "read", "review"], refuses: ["", "ask"] },
  askNamedSchema: {
    takes: ["cl-rp1/38", "devalbo/1"],
    refuses: ["cl-rp1", "cl-rp1/0", "/3", "38"],
  },
  askedOnSchema: { takes: ["2026-12-24"], refuses: ["2026-13-01", "Dec 24", ""] },
  askOpenSchema: {
    takes: [ask, { ...ask, kind: "do", holdsUp: "nothing; a step fewer each day" }],
    refuses: [
      { ...ask, question: "" },
      { ...ask, holdsUp: "" },
      { ...ask, done: true },
    ],
  },
  askLineSchema: { takes: ["Kind", "Asked", "Blocks"], refuses: ["Why"] },
  askLackingSchema: { takes: [lacking], refuses: [{ ...lacking, lacks: [] }] },
  daysSinceSchema: { takes: [0, 12], refuses: [-1, 0.5] },
};
