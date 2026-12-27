const main = "7a08dcd5".padEnd(40, "0");
const head = "d28d6742".padEnd(40, "0");
const tried = { is: "tried", slice: "slice-043", head, conflicts: ["naked-types.approved.json"] };
const gone = { is: "no-branch-here", slice: "slice-044", branch: "slice-044-start-in-one" };
const unkept = { is: "no-start-kept", slice: "slice-003" };
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  conflictRowSchema: {
    takes: [tried, { ...tried, conflicts: [] }, gone, unkept],
    refuses: [
      { ...tried, head: "d28d6742" },
      { ...tried, conflicts: [""] },
      { ...gone, conflicts: [] },
      { ...unkept, branch: "slice-003" },
    ],
  },
  conflictsAnswerSchema: {
    takes: [
      { main, rows: [tried, gone] },
      { main, rows: [] },
    ],
    refuses: [
      { main: null, rows: [] },
      { main, order: "given", rows: [] },
    ],
  },
  sliceToTrySchema: {
    takes: [
      { slice: "slice-043", branch: "slice-043-config" },
      { slice: "slice-003", branch: null },
    ],
    refuses: [{ slice: "slice-043" }],
  },
  conflictFilesSchema: { takes: [0, 8], refuses: [-1, 1.5] },
};
