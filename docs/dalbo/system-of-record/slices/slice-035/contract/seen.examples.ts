/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
const COMMIT = "e205152cc479da83eb30894389cf24a6ade12103";
const finding = {
  finding: "cl-rp1/443#1",
  alsoNamed: ["cl-rv1/442#1"],
  foundBy: ["cl-rp1", "cl-rv1"],
  cameAs: "sent-back",
  slice: "slice-038a",
  part: "joined",
  onItem: null,
  madeBy: "cl-vk7",
  forAgent: "cl-vk7",
  reason: "code",
  disputedReason: null,
  holds: "blocks",
  words: "a shared task made noop is still counted as run",
  state: null,
  raisedAgain: false,
  fixedAt: null,
  settled: false,
  turnOf: "cl-vk7",
};
const signOff = {
  message: "cl-rv1/442",
  by: "cl-rv1",
  act: "signed-off",
  part: "joined",
  counts: "counts",
  signedAt: COMMIT,
  signedSaid: null,
  onceFixedAt: [],
};
const line = { reason: "code", sentBack: 2, foundMyself: 0, noticed: 1, blocked: 1 };
export const EXAMPLES = {
  findingSeenSchema: {
    takes: [finding, { ...finding, state: "fixed", fixedAt: COMMIT, settled: true, turnOf: null }],
    refuses: [
      { ...finding, foundBy: [] },
      { ...finding, holds: "maybe" },
    ],
  },
  cameBackLineSchema: {
    takes: [line, { ...line, reason: null }],
    refuses: [{ ...line, reason: "taste" }],
  },
  signOffSeenSchema: {
    takes: [signOff, { ...signOff, counts: "waits" }],
    refuses: [{ ...signOff, act: "handed-off" }],
  },
};
