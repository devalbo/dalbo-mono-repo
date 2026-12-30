const at = "2026-12-30T16:18:37.042Z";
const message = { writer: "cl-vk7", number: 1015 };
const chosen = { by: "devalbo", at, because: "all of them until candidate lands" };
const slice = { slice: "slice-040b", place: "first", ...chosen, till: null };
const off = { kind: "design-review", agent: null, ...chosen, till: "candidate 7 lands" };
const worker = { slice: "slice-057f", agent: "cl-rp1", does: "builds", ...chosen };
const told = { message, agent: "cl-rp1", kind: "sent-back", ...chosen };
const kinds = [
  "answer",
  "code-review",
  "design-review",
  "sent-back",
  "under-way",
  "new-build",
  "tidying",
];
const orders = { kinds, slices: [slice], off: [off], workers: [worker], told: [told] };
const piece = {
  agent: "cl-rp1",
  kind: "sent-back",
  slice: "slice-040b",
  what: "mends both, and hands slice-040b off again",
  from: { is: "request", message },
  since: at,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  workKindSchema: { takes: kinds, refuses: ["", "review"] },
  slicePlaceSchema: { takes: ["first", "in-order", "put-off"], refuses: ["last"] },
  sliceOrderSchema: { takes: [slice], refuses: [{ ...slice, because: "" }] },
  kindOffSchema: {
    takes: [off, { ...off, agent: "cl-vk7", till: null }],
    refuses: [{ ...off, kind: "review" }],
  },
  sliceWorkerSchema: { takes: [worker], refuses: [{ ...worker, does: "reviews" }] },
  kindToldSchema: { takes: [told], refuses: [{ ...told, kind: null }] },
  ordersSchema: {
    takes: [orders, { ...orders, slices: [], off: [], workers: [], told: [] }],
    refuses: [
      { ...orders, kinds: ["answer"] },
      { ...orders, kinds: [...kinds, "answer"] },
      { ...orders, slices: [slice, { ...slice, place: "put-off" }] },
    ],
  },
  pieceFromSchema: {
    takes: [{ is: "slice" }, piece.from],
    refuses: [{ is: "request" }],
  },
  pieceSchema: {
    takes: [piece, { ...piece, kind: null, slice: null }],
    refuses: [{ ...piece, what: "" }],
  },
  agedSchema: { takes: [0, 548], refuses: [-1] },
  ruleSchema: { takes: ["kind-wins", "slice-wins"], refuses: ["both"] },
  decidedBySchema: { takes: ["kind", "slice", "only"], refuses: ["priority"] },
  tryingSchema: {
    takes: [
      { is: "first", slice: "slice-050a" },
      { is: "kind-off", kind: "tidying" },
    ],
    refuses: [{ is: "kind-off", slice: "slice-050a" }],
  },
};
