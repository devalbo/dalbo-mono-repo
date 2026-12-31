const at = "2026-12-30T16:18:37.042Z";
const message = { writer: "cl-vk7", number: 1015 };
const piece = {
  agent: "cl-rp1",
  kind: "sent-back",
  subject: { slice: "slice-040b", part: null },
  what: "mends both, and hands slice-040b off again",
  waitsFor: null,
  from: { is: "requests" },
  askedBy: [message],
  since: at,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  stageSchema: { takes: ["handed-off", "sent-back", "signed-off"], refuses: ["joined"] },
  pieceFromSchema: {
    takes: [{ is: "line" }, { is: "stage", message: null }, piece.from],
    refuses: [{ is: "stage" }],
  },
  pieceSchema: {
    takes: [piece, { ...piece, subject: null, askedBy: [] }],
    refuses: [
      { ...piece, what: "" },
      { ...piece, kind: null },
    ],
  },
  endedSchema: { takes: [0, 548], refuses: [-1] },
  ruleSchema: { takes: ["kind-wins", "slice-wins"], refuses: ["both"] },
  decidedBySchema: { takes: ["kind", "slice", "name", "last"], refuses: ["priority", "only"] },
  tryingSchema: {
    takes: [
      { is: "first", slice: "slice-050a" },
      { is: "kind-off", kind: "tidying" },
    ],
    refuses: [{ is: "kind-off", slice: "slice-050a" }],
  },
};
