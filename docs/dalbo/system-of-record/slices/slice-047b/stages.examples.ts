/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  checkStageSchema: { takes: ["static", "tests"], refuses: ["reads", "source"] },
  checkTaskSchema: {
    takes: ["root:format", "store-sqlite:lint"],
    refuses: ["format", ":format", "root:"],
  },
};
