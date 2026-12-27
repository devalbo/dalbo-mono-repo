const file = "packages/dalbo/tests/unit/commits/checkpoint.test.ts";
const kept = {
  name: "a checkpoint > commits the store whole",
  type: "unit",
  runs: "check+",
  setup: "any",
};
const tests = [kept, { ...kept, name: "a checkpoint > refuses a path outside", runs: "blocked" }];
const commit = "38bcd91639943c4312908eaaa1bea85a102cd2ea";
const weaker = {
  was: { file, test: kept },
  now: {
    file: "packages/dalbo/tests/stress/checkpoint.test.ts",
    test: { ...kept, type: "stress", runs: "daily+" },
  },
};
const compared = {
  gone: [{ file, tests }],
  moved: 3,
  added: 1,
  weaker: [weaker],
  fewer: [{ place: "packages/dalbo", type: "property", by: 1 }],
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  testNameSchema: { takes: ["CONF-06  an unknown slice is refused"], refuses: [""] },
  runsFromSchema: {
    takes: ["quick+", "check+", "daily+", "by-hand", "blocked"],
    refuses: ["never"],
  },
  keptTestSchema: {
    takes: [kept, { ...kept, setup: "each" }],
    refuses: [
      { ...kept, type: "scenarios" },
      { name: kept.name, type: "unit" },
      { ...kept, setup: "two" },
    ],
  },
  testsOfFileSchema: {
    takes: [
      { file, tests },
      { file, tests: [] },
    ],
    refuses: [{ file }, { file, tests: ["a name alone"] }],
  },
  listedCommitSchema: { takes: [commit], refuses: ["38bcd916", "main"] },
  testsRecordSchema: {
    takes: [
      { format: 1, commit, kinds: [{ kind: "unit", files: [{ file, tests }] }] },
      { format: 1, commit, kinds: [] },
    ],
    refuses: [
      { format: 2, commit, kinds: [] },
      { format: 1, kinds: [] },
    ],
  },
  countedTypeSchema: {
    takes: ["unit", "property", "seams", "integration", "e2e", "stress", "shared"],
    refuses: ["scenarios", "smoke"],
  },
  weakerSchema: { takes: [weaker], refuses: [{ was: weaker.was }] },
  repoRootSchema: { takes: ["/tmp/candidate"], refuses: ["packages/dalbo"] },
  landingTestsSchema: {
    takes: [
      { format: 1, commit, before: null, counts: [], compared },
      {
        format: 1,
        commit,
        before: commit,
        counts: [{ place: "packages/dalbo", type: "unit", runs: "check+", many: 4681 }],
        compared,
      },
    ],
    refuses: [{ format: 1, commit, counts: [], compared }],
  },
  testsPlaceSchema: { takes: ["packages/dalbo", "docs/dalbo/features"], refuses: [""] },
  testsComparedSchema: {
    takes: [compared, { gone: [], moved: 0, added: 5959, weaker: [], fewer: [] }],
    refuses: [
      { ...compared, fewer: [{ place: "packages/dalbo", type: "property", by: 0 }] },
      { ...compared, fewer: [{ place: "packages/dalbo", by: 1 }] },
      { ...compared, moved: -1 },
    ],
  },
};
