/** What each schema of the contract beside this takes and refuses. */
const why = "a step's name is a capital, by Gherkin's own way";
const approvedBy = 'devalbo, 2026-12-27: "just put them into a different bucket"';
const laterFor = { is: "scenario-style" };
export const EXAMPLES = {
  laterForSchema: {
    takes: [laterFor, { is: "junk-drawer", toLookAt: "whether it's our style in every test" }],
    refuses: [
      { is: "junk-drawer" },
      { is: "junk-drawer", toLookAt: "" },
      { is: "scenario-style", toLookAt: "it" },
      { is: "other" },
    ],
  },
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
        laterFor,
        why,
        approvedBy,
      },
    ],
    refuses: [
      { rule: "eslint/new-cap", letBy: {}, laterFor, why, approvedBy },
      { rule: "eslint/new-cap", letBy: { maxArgs: 2 }, laterFor, why },
      { rule: "new-cap", letBy: { maxArgs: 2 }, laterFor, why, approvedBy },
    ],
  },
  smellBucketedSchema: {
    takes: [{ smell: "folder-reach", laterFor, why, approvedBy }],
    refuses: [
      { smell: "folder-reach", laterFor, approvedBy },
      { smell: "folder-reach", why, approvedBy },
      { smell: "new-cap", laterFor, why, approvedBy },
    ],
  },
  laterNameSchema: {
    takes: ["for-later/eslint/new-cap", "for-later/folder-reach"],
    refuses: ["eslint/new-cap", "for-later/", "later/eslint/new-cap"],
  },
};
