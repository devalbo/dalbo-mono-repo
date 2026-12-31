const at = "2026-12-30T16:18:37.042Z";
const chosen = { by: "devalbo", at, because: "all of them until candidate lands" };
const slice = { slice: "slice-040b", agent: null, place: "first", ...chosen, till: null };
const only = { slices: ["slice-062h", "slice-040b"], ...chosen, till: "candidate 7 lands" };
const off = { kind: "design-review", agent: null, ...chosen, till: "candidate 7 lands" };
const work = {
  agent: "cl-vk7",
  kind: "code-review",
  slice: "slice-064b",
  what: "reviews slice-064b",
  waitsFor: "cl-rv1's tests are in it",
  since: at,
  ...chosen,
};
const subject = { slice: "slice-057o", part: null };
const crew = { ...subject, makes: "cl-rv1", reviews: ["cl-vk7"], waitsFor: null, ...chosen };
const kinds = [
  "answer",
  "code-review",
  "design-review",
  "sent-back",
  "under-way",
  "new-work",
  "tidying",
];
const orders = {
  keeper: "cl-ops1",
  kinds,
  slices: [slice],
  off: [off],
  only,
  crews: [crew],
  work: [work],
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  wholeSliceSchema: {
    takes: ["slice-062h"],
    refuses: ["slice-062h.verification", "slice-062h.words"],
  },
  workKindSchema: { takes: kinds, refuses: ["", "review"] },
  slicePlaceSchema: { takes: ["first", "in-order", "put-off"], refuses: ["last"] },
  sliceOrderSchema: {
    takes: [slice, { ...slice, agent: "cl-vk7" }],
    refuses: [{ ...slice, because: "" }],
  },
  kindOffSchema: {
    takes: [off, { ...off, agent: "cl-vk7", till: null }],
    refuses: [{ ...off, kind: "review" }],
  },
  onlySchema: { takes: [only], refuses: [{ ...only, slices: [] }] },
  workLineSchema: {
    takes: [work, { ...work, slice: null, waitsFor: null }],
    refuses: [
      { ...work, kind: null },
      { ...work, waitsFor: "" },
    ],
  },
  subjectSchema: {
    takes: [subject, { ...subject, part: "design" }],
    refuses: [{ slice: "slice-057o" }, { slice: "slice-062h.verification", part: null }],
  },
  crewSchema: {
    takes: [crew, { ...crew, part: "held", waitsFor: "slice-057n is signed" }],
    refuses: [{ ...crew, reviews: [] }],
  },
  ordersSchema: {
    takes: [
      orders,
      { ...orders, slices: [], off: [], only: null, crews: [], work: [] },
      { ...orders, crews: [crew, { ...crew, part: "design" }] },
      { ...orders, slices: [slice, { ...slice, agent: "cl-vk7", place: "put-off" }] },
    ],
    refuses: [
      { ...orders, kinds: ["answer"] },
      { ...orders, crews: [crew, crew] },
      { ...orders, kinds: [...kinds, "answer"] },
      { ...orders, slices: [slice, { ...slice, place: "put-off" }] },
    ],
  },
};
