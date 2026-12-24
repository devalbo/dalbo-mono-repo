/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  approvalStandsSchema: {
    takes: [
      { is: "stands" },
      { is: "of-an-older-text", sections: ["Goal"], linesDiffer: null },
      { is: "of-an-older-text", sections: null, linesDiffer: 3 },
      { is: "file-gone" },
    ],
    refuses: [{ is: "of-an-older-text" }, { is: "approved" }],
  },
};
