const FILE = "packages/limits/src/ports.ts";
const run = {
  changes: [{ package: "dalbo-limits", what: "internals-only", usedBy: ["dalbo"] }],
  tasks: [{ task: "limits:quick-unit", how: "passed", took: 2.4 }],
  unitTests: 309,
  scenarios: 0,
  edited: [
    { is: "file", kind: "integration", path: "packages/limits/tests/integration/a.test.ts" },
  ],
  notLookedAt: ["archive/a.ts"],
  noTestFor: [FILE],
  coverage: { percent: 99.5, shortIn: [FILE] },
  notRun: [{ task: "dalbo:scenarios", tests: null }],
  took: 21,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  changedFileSchema: {
    takes: [
      { path: FILE, lines: "all" },
      { path: FILE, lines: [3, 4] },
    ],
    refuses: [
      { path: FILE, lines: "some" },
      { path: "", lines: "all" },
    ],
  },
  editedTestSchema: {
    takes: [
      { is: "feature", path: "docs/dalbo/features/slices.feature" },
      { is: "scenarios", path: "docs/dalbo/features/slices.feature", at: [12] },
    ],
    refuses: [{ is: "file", kind: "unit", path: FILE }],
  },
  scenarioSpanSchema: {
    takes: [{ is: "scenario", from: 3, to: 9, runs: true }],
    refuses: [{ is: "rule", from: 3, to: 9, runs: true }],
  },
  taskSchema: { takes: ["dalbo:quick-unit"], refuses: ["quick-unit"] },
  taskRanSchema: {
    takes: [{ task: "dalbo:lint", how: "cached", took: 0 }],
    refuses: [{ task: "dalbo:lint", how: "cached", took: -1 }],
  },
  packageChangeSchema: {
    takes: [{ package: "dalbo-facts", what: "contract", usedBy: [] }],
    refuses: [{ package: "dalbo-facts", what: "nothing", usedBy: [] }],
  },
  quickRunSchema: { takes: [run, { ...run, coverage: null }], refuses: [{ ...run, took: "21 s" }] },
};
