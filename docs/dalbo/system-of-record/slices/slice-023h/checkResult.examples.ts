const count = {
  of: "eslint/max-params",
  in: "packages/dalbo/src/commands",
  many: 41,
  needsApproval: false,
};
const result = {
  format: 1,
  checker: "lint-dailies",
  countedAt: "2026-12-24T05:30:12Z",
  commit: "697e22f1c4d875dcdb4a7e365b782a665730f237",
  readFrom: { kind: "commit" },
  measuredBy: ["oxlint 1.98.0", "321 rules"],
  passed: true,
  counts: [count],
};
const trend = {
  checker: "lint-dailies",
  of: count.of,
  at: [{ commit: result.commit, countedAt: result.countedAt, many: 0 }],
};
const moved = { of: count.of, in: count.in, was: 41, now: 0 };
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  countedCommitSchema: { takes: [result.commit], refuses: ["697e22f1"] },
  checkerNameSchema: { takes: ["naked-types"], refuses: ["", "Naked Types"] },
  countedInSchema: {
    takes: [".", "packages/dalbo/src/cli/args.ts"],
    refuses: ["", "/Users/a", "a/"],
  },
  checkCountSchema: {
    takes: [count, { ...count, needsApproval: true }],
    refuses: [
      { ...count, many: 0 },
      { ...count, of: "" },
      { of: count.of, in: count.in, many: count.many },
    ],
  },
  checkResultSchema: {
    takes: [
      result,
      { ...result, checker: "naked-types", measuredBy: [], passed: false },
      { ...result, counts: [] },
      { ...result, readFrom: { kind: "uncommitted" } },
      {
        ...result,
        checker: "doc-links",
        readFrom: { kind: "with-records", records: result.commit },
      },
    ],
    refuses: [
      { ...result, format: 2 },
      { ...result, commit: "697e22f1" },
      { ...result, countedAt: "2026-12-24" },
      { ...result, lines: [] },
      { ...result, readFrom: { kind: "with-records" } },
    ],
  },
  countTrendSchema: { takes: [trend], refuses: [{ ...trend, at: [] }] },
  countMovedSchema: { takes: [moved], refuses: [{ ...moved, was: -1 }] },
};
