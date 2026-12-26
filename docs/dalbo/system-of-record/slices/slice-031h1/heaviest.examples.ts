const usual = {
  workspace: "dalbo-mono-repo",
  package: "dalbo",
  tests: "scenarios",
  seconds: 2306,
  at: "2026-12-24T14:02:11.000Z",
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  machineHeaviestSchema: {
    takes: [
      { coresPercent: 95 },
      { coresPercent: 95, keptFromHeaviest: 4, heaviestFromSeconds: 200 },
      { coresPercent: 95, maxCoresAllowed: 8, keptFromHeaviest: 0 },
    ],
    refuses: [
      { keptFromHeaviest: 4 },
      { coresPercent: 95, keptFromHeaviest: -1 },
      { coresPercent: 95, keptFromHeaviest: 1.5 },
      { coresPercent: 95, heaviestFromSeconds: 0 },
    ],
  },
  usualTimeSchema: {
    takes: [usual, { ...usual, seconds: 0 }],
    refuses: [
      { ...usual, seconds: null },
      { ...usual, seconds: 25.5 },
      { ...usual, tests: "" },
    ],
  },
};
