const offered = {
  before: ["review"],
  unlessTyped: "review",
  reviewing: [],
  checks: ["lint"],
  places: [],
};

const listed = {
  run: "8QmTq0aXb1cD2eF3gH4iJw",
  who: "cl-vk7",
  how: { is: "passed", partial: false },
  commit: "45c323c3d533a30ca71d0a7d9c22e294d5298acf",
  began: "2026-12-28T02:14:00.000Z",
  endedAt: "2026-12-28T02:18:00.000Z",
  before: "review",
  tree: "as-committed",
  cache: "none",
  endRecorded: true,
  runFor: null,
  startedCommand: ["node", "packages/vitest-preset/bin/checks.ts", "--before", "review"],
  typedInFolder: ".",
};
const at = "2026-12-28T02:14:00.000Z";
const began = {
  is: "began",
  run: listed.run,
  who: "cl-vk7",
  at,
  commit: listed.commit,
  machineName: "a-computer",
  worktreeName: "dalbo-mono-repo-vk7",
  before: "review",
  leftOut: [],
  cache: "allowed",
  filesUncommitted: false,
  runFor: null,
  startedCommand: listed.startedCommand,
  typedInFolder: ".",
  loadAtStart: 9.4,
  coreCount: 14,
};

/** What each schema of the contract beside this takes and refuses. */
const LINTED = {
  check: "lint",
  place: "store-json",
  how: "passed",
  fromCache: true,
  tookMs: 307,
  waitedMs: null,
  filesRead: "9a646c0fdeb3d2f27f9633e6ca8eb38c78dcbf3f4d7ff0f4226a964c2be18969",
};
export const EXAMPLES = {
  packageChecksSchema: {
    takes: [
      {},
      { name: "a-repo" },
      { name: "a-repo", dalbo: { checksBy: ["node", "packages/vitest-preset/bin/checks.ts"] } },
    ],
    refuses: [{ dalbo: {} }, { dalbo: { checksBy: [] } }, { dalbo: { checksBy: "node" } }],
  },
  filesReadMarkSchema: { takes: [LINTED.filesRead], refuses: ["", "9a64", "not a mark"] },
  checkResultSchema: {
    takes: [LINTED, { ...LINTED, how: "not-known", fromCache: false, filesRead: null }],
    refuses: [{ ...LINTED, how: "stopped" }, { ...LINTED, place: "packages/lint" }, {}],
  },
  checkLoggedSchema: {
    takes: [{ run: listed.run, at, stage: "static", result: LINTED }],
    refuses: [
      { run: listed.run, at, result: LINTED },
      { run: listed.run, at, stage: "static", result: { ...LINTED, tookMs: -1 } },
    ],
  },
  checksBySchema: {
    takes: [["node", "packages/vitest-preset/bin/checks.ts"]],
    refuses: [[], [""]],
  },
  beforeSchema: { takes: ["next-edit"], refuses: ["Next edit", ""] },
  checksOfferedSchema: {
    takes: [offered, { ...offered, places: ["stores"] }],
    refuses: [
      { ...offered, before: [] },
      { ...offered, checks: [] },
    ],
  },
  checkToldSchema: {
    takes: [
      { is: "begins", runs: ["lint"], leavesOut: [], cache: "allowed" },
      { is: "nothing-changed", sameAs: listed.commit },
      { is: "stage-began", stage: "static", runs: ["lint"] },
      { is: "stage-ended", stage: "static", passed: false, failed: ["lint"] },
      { is: "ended", passed: true },
    ],
    refuses: [
      { is: "begins", runs: ["lint"] },
      { is: "begins", runs: [], leavesOut: [], cache: "none" },
      { is: "stage-began", stage: "static" },
      { is: "ended" },
    ],
  },
  runShownSchema: {
    takes: [
      { is: "passed", partial: true },
      { is: "never-ended" },
      { is: "nothing-changed", sameAs: listed.commit, standsOn: listed.run },
      { is: "nothing-changed", sameAs: listed.commit, standsOn: null },
    ],
    refuses: [{ is: "passed" }, { is: "failed" }, { is: "nothing-changed", sameAs: listed.commit }],
  },
  placeNamedSchema: { takes: ["stores"], refuses: ["packages/limits"] },
  cacheUsedSchema: { takes: ["not-for-this-step"], refuses: ["yes"] },
  startedCommandSchema: { takes: [["node", "checks.ts"]], refuses: [[], "node checks.ts", [""]] },
  typedInFolderSchema: {
    takes: [".", "packages/dalbo"],
    refuses: ["", "/Users/someone/repo", "../other", "packages/../.."],
  },
  reportStartSchema: {
    takes: [{ worktreeAt: "/work/repo", startedCommand: ["node"], process: 4242 }],
    refuses: [{ startedCommand: ["node"] }],
  },
  reportEndSchema: { takes: [{ exited: null, treeMoved: true }], refuses: [{ exited: 0 }] },
  runTreeSchema: { takes: ["moved"], refuses: ["clean"] },
  runLoggedSchema: {
    takes: [
      began,
      { ...began, leftOut: null, cache: null, before: null },
      { ...began, loadAtStart: null, coreCount: null },
      { is: "stage", run: listed.run, at, stage: "static", how: "passed" },
      {
        is: "ended",
        run: listed.run,
        at,
        how: { is: "passed", partial: false },
        exited: 0,
        treeMoved: false,
      },
    ],
    refuses: [
      { ...began, who: undefined },
      { ...began, loadAtStart: undefined },
      { ...began, coreCount: 0 },
      { ...began, filesUncommitted: undefined },
      { is: "stage", run: listed.run, at, stage: "static", how: "skipped" },
    ],
  },
  runListedSchema: {
    takes: [listed, { ...listed, before: null, tree: "moved", runFor: "slice-031h2's hand-off" }],
    refuses: [
      { ...listed, commit: "main" },
      { ...listed, tree: undefined },
    ],
  },
  exitedSchema: { takes: [0, null], refuses: [-1, 256] },
  runsAskedSchema: { takes: [{ run: null, commit: null, agent: "cl-rp1" }], refuses: [{}] },
  runsRefusalSchema: { takes: ["RUN_NOT_FOUND"], refuses: ["NOT_OFFERED"] },
  checkRefusalSchema: { takes: ["NOT_OFFERED"], refuses: ["not offered"] },
};
