/** What each schema of the contract beside this takes and refuses. */
const why = "a step's name is a capital, by Gherkin's own way";
const approvedBy = 'devalbo, 2026-12-27: "just put them into a different bucket"';
export const EXAMPLES = {
  calledNameSchema: { takes: ["Given", "tester.run"], refuses: ["", "Given(", "tester."] },
  letBySchema: {
    takes: [
      { capIsNewExceptions: ["Given", "When"] },
      { allowedFunctionCalls: ["Given"] },
      { additionalTestBlockFunctions: ["Then"] },
      { maxArgs: 2 },
    ],
    refuses: [{}, { capIsNewException: ["Given"] }, { capIsNewExceptions: [] }, { maxArgs: 0 }],
  },
  lintBucketedSchema: {
    takes: [
      {
        rule: "eslint/new-cap",
        letBy: { capIsNewExceptions: ["Given", "When"] },
        why,
        approvedBy,
      },
    ],
    refuses: [
      { rule: "eslint/new-cap", letBy: {}, why, approvedBy },
      { rule: "eslint/new-cap", letBy: { maxArgs: 2 }, why },
      { rule: "new-cap", letBy: { maxArgs: 2 }, why, approvedBy },
    ],
  },
  smellBucketedSchema: {
    takes: [{ smell: "folder-reach", why, approvedBy }],
    refuses: [
      { smell: "folder-reach", approvedBy },
      { smell: "new-cap", why, approvedBy },
    ],
  },
  laterNameSchema: {
    takes: ["for-later/eslint/new-cap", "for-later/folder-reach"],
    refuses: ["eslint/new-cap", "for-later/", "later/eslint/new-cap"],
  },
};
