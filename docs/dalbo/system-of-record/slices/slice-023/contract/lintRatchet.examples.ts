const kept = { rule: "eslint/max-params", package: "dalbo", part: "src", most: 41 };
const site = { rule: "import/no-cycle", package: "dalbo", part: "src", file: "a.ts", line: 3 };
const measured = {
  designRules: { "eslint/max-params": [{ max: 3 }], "import/no-cycle": null },
  countedBySmell: { "closed-sets/no-unexplained-as-const": "as-const" },
  leftOut: ["archive/**"],
};
const approvedBy = "devalbo, 2026-12-24: yes";
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  heldRuleNameSchema: { takes: ["eslint/max-params"], refuses: ["max-params"] },
  lintRowSchema: {
    takes: [kept, { ...kept, part: "tests" }, { ...kept, approvedBy }],
    refuses: [
      { ...kept, most: 0 },
      { ...kept, part: "src/commands" },
      { ...kept, rule: "max-params" },
      { ...kept, approvedBy: "" },
    ],
  },
  lintMeasuredSchema: {
    takes: [measured, { designRules: {}, countedBySmell: {}, leftOut: [] }],
    refuses: [
      { designRules: {}, leftOut: [] },
      { ...measured, leftOut: [""] },
      { ...measured, countedBySmell: { "closed-sets/no-unexplained-as-const": "no-such-smell" } },
    ],
  },
  lintListSchema: {
    takes: [
      { approvedBy, measured, rows: [] },
      { approvedBy, measured, rows: [kept] },
    ],
    refuses: [
      { approvedBy, rows: [kept] },
      { approvedBy: "", measured, rows: [] },
    ],
  },
  lintSiteSchema: {
    takes: [site],
    refuses: [
      { ...site, line: 0 },
      { ...site, file: "" },
    ],
  },
};
