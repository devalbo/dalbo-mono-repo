const slices = ["slice-045b", "slice-044"];
const files = ["packages/dalbo/tests/helpers/fakeCode.ts"];
const main = "fc915822".padEnd(40, "0");
const eachOther = { is: "with-each-other", slices, mendedBy: null };
const withMain = { is: "with-main", slice: "slice-043" };
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  pairTriedSchema: {
    takes: [
      { slices, files },
      { slices, files: [] },
    ],
    refuses: [{ slices }, { slices: ["slice-044"], files }],
  },
  mergesTriedSchema: {
    takes: [
      { main, rows: [], tried: [{ slices, files: [] }] },
      { main, rows: [], tried: [] },
    ],
    refuses: [{ main, rows: [] }],
  },
  conflictBetweenSchema: {
    takes: [withMain, eachOther, { ...eachOther, mendedBy: "slice-044" }],
    refuses: [{ is: "with-main" }, { is: "with-each-other", slices }],
  },
  filesTogetherSchema: {
    takes: [
      { files, between: [withMain, eachOther] },
      { files, between: [eachOther] },
    ],
    refuses: [
      { files: [], between: [withMain] },
      { files, between: [] },
    ],
  },
};
