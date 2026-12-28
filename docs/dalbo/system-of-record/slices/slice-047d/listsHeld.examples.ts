const approval = {
  approver: "devalbo",
  at: "2026-12-28T04:31:00.000Z",
  asked: "x.ts at 3, for a slice",
  words: "yes",
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  approvalSchema: {
    takes: [approval, { ...approval, at: "2026-12-24T12:00:00.000Z" }],
    refuses: [
      { ...approval, approver: "Dev Albo" },
      { ...approval, at: "2026-12-24" },
      { ...approval, words: "" },
      { approver: "devalbo", words: "yes" },
      'devalbo, 2026-12-28: "yes"',
    ],
  },
  notApprovedSchema: { takes: ["approved-before"], refuses: ["old"] },
  listRowSchema: {
    takes: [
      { file: "a.ts", most: 2 },
      { file: "a.ts", most: 3, approvedBy: approval },
      { file: "a.ts" },
    ],
    refuses: [
      { file: "a.ts", most: 0 },
      { file: "a.ts", most: 2, approvedBy: "yes" },
    ],
  },
  approvedListSchema: {
    takes: [
      { approvedBy: [approval], rows: [] },
      { note: "noon is a stand-in", approvedBy: [approval], rows: [] },
      { approvedBy: [approval], rows: [{ most: 1 }], forLater: [] },
    ],
    refuses: [{ rows: [] }, { approvedBy: [], rows: [] }],
  },
  listFileSchema: {
    takes: ["naked-types.approved.json"],
    refuses: ["naked-types.json", "a/b.approved.json"],
  },
  comparedWithSchema: { takes: ["2b366c8a039bb623b952029da3efccf06ed93518"], refuses: ["main"] },
  cantCompareSchema: { takes: ["NO_MAIN"], refuses: ["no main"] },
};
