const counts = {
  oxlintVersion: "1.98.0",
  rulesRun: 312,
  design: { "eslint/max-params": { "dalbo/src/commands": 41, "dalbo/tests": 12 } },
  layoutTotal: 4700,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  dailyRuleSchema: {
    takes: [{ rule: "eslint/max-params", mark: "design" }],
    refuses: [
      { rule: "max-params", mark: "design" },
      { rule: "eslint/one-var", mark: "style" },
    ],
  },
  lintFolderSchema: {
    takes: ["dalbo/src/commands", "limits/src", "dalbo/shared-test", "limits"],
    refuses: ["packages/dalbo/src"],
  },
  dailyLintCountsSchema: {
    takes: [counts, { ...counts, design: {} }],
    refuses: [
      { ...counts, design: { "eslint/max-params": { "dalbo/tests": 0 } } },
      { ...counts, rulesRun: 0 },
    ],
  },
};
