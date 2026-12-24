/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
const COMMIT = "e205152cc479da83eb30894389cf24a6ade12103";
const subject = {
  words: "slice-033b joined",
  slice: "slice-033b",
  commit: COMMIT,
  blob: null,
  handedOffIn: "cl-ops1/287",
};
export const EXAMPLES = {
  oldSubjectSchema: {
    takes: [
      subject,
      { words: "the guide", slice: null, commit: null, blob: null, handedOffIn: null },
    ],
    refuses: [
      { ...subject, words: "" },
      { ...subject, commit: "2b168d3b" },
    ],
  },
};
