/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  turnBecauseSchema: {
    takes: [
      { is: "asked" },
      {
        is: "answered",
        as: [
          { by: "cl-rp1", is: "done" },
          { by: "cl-rv1", is: "declined" },
        ],
      },
      { is: "answered", as: [{ by: "cl-vk7", is: "other" }] },
      { is: "handed-to-you", part: "build", asRole: null },
      { is: "handed-to-you", part: null, asRole: "reviewer" },
      { is: "finding", finding: "cl-rp1/443#1", stillReading: ["cl-rv1"] },
      { is: "sign-again", part: "contract" },
      { is: "hand-off-again", part: "build" },
      { is: "all-signed", part: "joined" },
      { is: "declined", part: "build", by: ["cl-rv1"] },
    ],
    refuses: [
      { is: "answered" },
      { is: "answered", as: [] },
      { is: "answered", as: [{ by: "cl-rp1", is: "later" }] },
      { is: "handed-to-you" },
      { is: "finding" },
      { is: "finding", finding: "cl-rp1/443#1" },
      { is: "declined", part: "build", by: [] },
      { is: "for-the-record" },
    ],
  },
  turnSchema: {
    takes: [
      {
        of: "cl-rp1",
        message: "cl-vk7/385",
        since: "2026-12-24T00:27:22.000Z",
        slice: "slice-038a",
        because: { is: "handed-to-you", part: "joined", asRole: "reviewer" },
      },
      {
        of: "cl-albo1",
        message: "cl-rv1/441",
        since: "2026-12-24T00:27:22.000Z",
        slice: null,
        because: { is: "asked" },
      },
    ],
    refuses: [
      {
        of: "cl-rp1",
        message: "cl-vk7",
        since: "2026-12-24T00:27:22.000Z",
        slice: null,
        because: { is: "asked" },
      },
      { of: "cl-rp1", message: "cl-vk7/385", slice: null, because: { is: "asked" } },
    ],
  },
};
