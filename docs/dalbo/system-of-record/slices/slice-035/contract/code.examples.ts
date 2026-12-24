/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
const COMMIT = "e205152cc479da83eb30894389cf24a6ade12103";
const EARLIER = "d3928e68d4a796778072a9725a2108ccdbf1b949";
const BLOB = "f7b414a9fbedae63efb308c3850c26fd00ed926a";
const between = { commit: COMMIT, is: "commit", files: ["docs/a.md"] };
const git = {
  head: COMMIT,
  branch: "slice-038a-check-names",
  uncommitted: false,
  commits: { [COMMIT]: { parents: [EARLIER], files: { "docs/a.md": BLOB }, madeAgain: null } },
  branches: { main: EARLIER },
  blobs: { [BLOB]: "words" },
};
export const EXAMPLES = {
  firstParentSchema: {
    takes: [{ commit: COMMIT, parents: [EARLIER], files: [] }],
    refuses: [{ commit: "e205152c", parents: [], files: [] }],
  },
  commitBetweenSchema: { takes: [between], refuses: [{ ...between, is: "rebase" }] },
  carriesSchema: {
    takes: [
      { is: "same-head" },
      { is: "carries", over: [COMMIT] },
      { is: "sign-again", new: [COMMIT] },
      { is: "not-in-its-history" },
    ],
    refuses: [
      { is: "carries", over: [] },
      { is: "sign-again", over: [COMMIT] },
    ],
  },
  codeFileSchema: { takes: [git, { ...git, branch: null }], refuses: [{ ...git, head: null }] },
};
