const dalbo = {
  tsconfigs: ["tsconfig.base.json"],
  include: ["src", "tests", "bin", "*.config.ts"],
  sharedTasks: [
    { task: "typecheck", in: "every" },
    { task: "property", in: "some" },
  ],
  tests: [{ folder: "tests/property", by: "property" }],
  testFilesEnd: ".test.ts",
};
const archive = {
  folder: "archive/dalbo",
  why: "the archive is a snapshot, and isn't changed",
  approvedBy: 'devalbo, 2026-12-25: "yes"',
};
const bfg = {
  tsconfigs: [
    "@brute-force-games/typescript-config/tsconfig.base.json",
    "@brute-force-games/typescript-config/tsconfig.browser.json",
  ],
  include: null,
  sharedTasks: [],
  tests: [],
  testFilesEnd: null,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  sharedTsconfigSchema: {
    takes: ["tsconfig.base.json", bfg.tsconfigs[0]],
    refuses: ["", "tsconfig.base"],
  },
  conventionTaskSchema: {
    takes: ["typecheck", "check:all", "Type_Check"],
    refuses: ["", "Type Check"],
  },
  taskRunsSchema: { takes: ["tsc --noEmit -p ."], refuses: [""] },
  sharedTaskSchema: {
    takes: dalbo.sharedTasks,
    refuses: [{ task: "lint" }, { task: "lint", in: "most" }],
  },
  packageTaskSchema: {
    takes: [
      { folder: "packages/config/limits", task: "lint", runs: "oxlint ." },
      { folder: ".", task: "format", runs: "oxfmt --check" },
      { folder: "p/a", task: "typecheck", runs: "tsc --noEmit (its failure is let by)" },
    ],
    refuses: [{ folder: ".", task: "check", runs: "" }],
  },
  taskDifferenceSchema: {
    takes: [
      { is: "not-there", folder: "packages/store-tests", task: "coverage" },
      { is: "runs-otherwise", folder: "p/b", task: "lint", runs: "oxlint src", most: "oxlint ." },
      { is: "runs-otherwise", folder: "p/b", task: "lint", runs: "oxlint src", most: null },
    ],
    refuses: [
      { is: "not-there", folder: "p/b", task: "lint", runs: "oxlint ." },
      { is: "left-out" },
    ],
  },
  testFilesEndSchema: { takes: [".test.ts", ".spec.tsx"], refuses: ["test.ts", ".ts"] },
  testsRunBySchema: { takes: dalbo.tests, refuses: [{ folder: "tests/property" }] },
  notJudgedSchema: {
    takes: [archive],
    refuses: [
      { folder: "archive/dalbo", why: archive.why },
      { folder: "archive/dalbo", approvedBy: archive.approvedBy },
      { ...archive, approvedBy: "" },
    ],
  },
  conventionsSchema: {
    takes: [dalbo, bfg, { ...dalbo, notJudged: [archive] }],
    refuses: [
      { ...dalbo, notJudged: ["archive/dalbo"] },
      { ...dalbo, tsconfigs: [] },
      { ...dalbo, include: [] },
      { ...dalbo, react: true },
    ],
  },
  conventionPartSchema: { takes: ["tsconfigs", "tasks"], refuses: ["react"] },
};
