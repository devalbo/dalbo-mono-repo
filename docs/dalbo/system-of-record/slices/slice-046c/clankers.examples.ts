const row = {
  agent: "cl-rv1",
  polledAt: "2026-12-24T13:46:00.000Z",
  unread: 2,
  didAt: "2026-12-24T13:46:40.000Z",
  lastAbout: { slice: "slice-031h", state: "building" },
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  lastAboutSchema: {
    takes: [row.lastAbout, { slice: "slice-005", state: null }],
    refuses: [{ slice: "005", state: null }, { slice: "slice-005" }],
  },
  clankerRowSchema: {
    takes: [row, { ...row, unread: 0, lastAbout: null }, { ...row, polledAt: null, didAt: null }],
    refuses: [
      { ...row, unread: -1 },
      { ...row, polledAt: "12 min" },
      { ...row, on: "reviews" },
    ],
  },
};
