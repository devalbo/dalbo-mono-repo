const commit = "b13771a60485ea6eb467dfecd915874eadf2ef00";
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  checkedCommitSchema: { takes: [commit], refuses: ["b13771a6", ""] },
  commitMessageSchema: { takes: ["plan: approved", "fix: a\n\nand why"], refuses: [7] },
  branchCommitSchema: {
    takes: [{ commit, message: "plan: approved" }],
    refuses: [{ commit: "b13", message: "plan: approved" }, { commit }],
  },
};
