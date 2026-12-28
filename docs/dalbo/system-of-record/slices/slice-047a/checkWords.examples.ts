const row = {
  name: "doc-links",
  for: "each link goes somewhere",
  underReview: "whole-repo",
  heldTo: "fixed-rule",
  runs: ["check", "check:all"],
};
const noRuns = { ...row, runs: undefined };
const noFor = { ...row, for: undefined };
const noReview = { ...row, underReview: undefined };
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  checkCommandSchema: { takes: ["check", "check:all", "quick"], refuses: ["check:some", ""] },
  underReviewSchema: { takes: ["source-code", "running-program"], refuses: ["tests"] },
  heldToSchema: { takes: ["approved-list"], refuses: ["earlier-run"] },
  thoroughnessSchema: {
    takes: [{ before: "review", stillAtRisk: "a cached pass" }],
    refuses: [{ before: "review" }, { before: "", stillAtRisk: "a cached pass" }],
  },
  dailyKindSchema: { takes: ["unit", "stress"], refuses: ["coverage"] },
  runByCommandSchema: {
    takes: ["check", { daily: "stress" }],
    refuses: ["daily", { daily: "coverage" }],
  },
  checkRowSchema: {
    takes: [
      row,
      { ...row, runs: [{ daily: "unit" }] },
      { ...row, runs: ["check:all", { daily: "unit" }] },
    ],
    refuses: [
      noRuns,
      noReview,
      { ...row, heldTo: "nothing" },
      { ...row, runs: [] },
      { ...row, runs: ["nightly"] },
      { ...row, runs: ["daily"] },
      { ...row, runs: ["check"], dailyKind: "unit" },
      noFor,
      { ...row, for: "" },
      { ...row, name: "Doc Links" },
      { ...row, stage: "reads" },
    ],
  },
};
