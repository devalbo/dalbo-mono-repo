const PLACES = {
  typecheck: ["dalbo"],
  lint: ["dalbo"],
  coverage: ["dalbo"],
  integration: ["dalbo"],
  property: ["dalbo"],
  seams: ["dalbo"],
  scenarios: ["dalbo"],
  "scenarios-whole": ["dalbo"],
  exclusions: ["dalbo"],
  format: ["dalbo"],
  sizes: ["dalbo"],
  limits: ["dalbo"],
  "package-rules": ["dalbo"],
  "test-tags": ["dalbo"],
  "secrets-scan": ["dalbo"],
  stress: ["dalbo"],
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  devCheckTypeSchema: {
    takes: ["coverage", "scenarios-whole", "stress"],
    refuses: ["", "coverrage", "Coverage", ":coverage", "unit", "dalbo:coverage"],
  },
  checkNameFoundSchema: { takes: ["scenarios-all"], refuses: [""] },
  scriptNameFoundSchema: { takes: ["quick"], refuses: [""] },
  scriptTextSchema: { takes: ["moon run :lint --force"], refuses: [""] },
  checkedPackageSchema: { takes: ["dalbo", "store-json", "root"], refuses: ["", "packages/dalbo"] },
  devCheckPlacesSchema: {
    takes: [PLACES, {}, { lint: ["dalbo"] }],
    refuses: [
      { ...PLACES, lint: [] },
      { ...PLACES, "scenarios-all": ["dalbo"] },
    ],
  },
  checkScriptSchema: {
    takes: ["check", "check:all", "daily", "stress"],
    refuses: ["quick", "test"],
  },
  devCheckProblemSchema: {
    takes: [
      { is: "script-names-no-check", script: "check", found: "scenarios-all" },
      { is: "task-not-listed", found: "scenarios-all" },
      { is: "no-task", check: "scenarios" },
      { is: "never-run", check: "limits" },
      { is: "wrong-scenarios", script: "check:all", found: "scenarios" },
      { is: "wrong-scenarios", script: "check:all", found: null },
      { is: "all-without", without: "--force" },
      { is: "script-not-looked-at", script: "quick" },
      { is: "runs-elsewhere", check: "property", in: "dalbo", now: "gone" },
      { is: "in-one-alone", script: "check", check: "sizes" },
    ],
    refuses: [
      { is: "no-task", check: "scenarios-all" },
      { is: "in-one-alone", script: "daily", check: "sizes" },
      { is: "script-names-no-check", found: "scenarios-all" },
    ],
  },
};
