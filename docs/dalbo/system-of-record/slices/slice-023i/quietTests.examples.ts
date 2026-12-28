const test = { project: "sqlite", file: "a.feature", test: "one" };
const row = { package: "packages/dalbo", run: "stress", ...test };
const kept = { ...test, quietMs: 6000, ended: "passed" };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  quietMsSchema: { takes: [0, 30_000.5], refuses: [-1] },
  quietEndedSchema: { takes: ["skipped"], refuses: ["ok"] },
  quietPackageSchema: { takes: ["packages/dalbo"], refuses: ["dalbo"] },
  quietMeasuredSchema: {
    takes: [{ run: "unit", tests: 3, outsideTestsMs: 0, kept: [kept] }],
    refuses: [
      { run: "unit", tests: 3, kept: [] },
      { run: "unit", tests: 1, outsideTestsMs: 0, kept: [{ ...test, quietMs: 6000 }] },
      { run: "all", tests: 0, outsideTestsMs: 0, kept: [] },
    ],
  },
  quietRowSchema: {
    takes: [row, { ...row, approvedBy: "devalbo: yes" }],
    refuses: [{ ...row, most: 3 }],
  },
  quietListSchema: {
    takes: [{ approvedBy: "devalbo: yes", rows: [row] }],
    refuses: [{ rows: [] }],
  },
};
