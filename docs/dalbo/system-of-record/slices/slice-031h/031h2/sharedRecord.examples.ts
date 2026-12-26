const run = {
  id: "0b0e4a7e-6a55-4b0c-8a53-52f0c6c1d001",
  who: "cl-ops1",
  command: "check:all",
  purpose: "the candidate of slice-043",
  workspace: "dalbo-mono-repo",
  folder: "/Users/a/dalbo-mono-repo-candidate",
  branch: "slice-043-candidate",
  pid: 400,
  commit: "7e2828bbb20082aeddfac8453578536cd636e46e",
  uncommitted: 0,
  format: 1,
  since: "2026-12-24T14:56:40.000Z",
  endedAt: null,
  exitCode: null,
};
const suite = {
  id: "6f1c1a52-0c0e-4b52-9a55-0b7c4a0b8f11",
  run: run.id,
  package: "dalbo",
  tests: "scenarios-whole",
  most: 13,
  least: 4,
  asked: 208,
  typed: 0,
  watching: 0,
  workspaceMost: null,
  usualSeconds: 640,
  done: 12,
  of: 60,
  pid: 412,
  askedAt: "2026-12-24T14:57:00.000Z",
  startedAt: "2026-12-24T14:57:02.000Z",
  had: 9,
  progressAt: "2026-12-24T14:57:10.000Z",
  endedAt: null,
  ended: null,
};
const worker = {
  worker: 3,
  suite: suite.id,
  doing: "docs/dalbo/features/slices.feature",
  doingSince: "2026-12-24T14:57:10.000Z",
};
const change = { number: 212, at: "2026-12-24T15:20:00.000Z" };
const happened = { ...change, what: "started", run: run.id, suite: suite.id, used: 9, limit: 13 };
const format = { format: 1, oldestAllowed: 1 };
const view = {
  note: "A view of shared.sqlite, which is the record. Everything here, each suite's progress too, is as of recordChange: for what's so now, read the record.",
  recordChange: change,
  recordFormat: format,
  runs: [run],
  suites: [suite],
  workers: [worker],
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  checkRunIdSchema: { takes: [run.id], refuses: ["412", ""] },
  suiteIdSchema: { takes: [suite.id], refuses: ["412", ""] },
  checkRunSchema: {
    takes: [
      run,
      {
        ...run,
        who: null,
        purpose: null,
        branch: null,
        commit: null,
        uncommitted: null,
        command: "vitest",
      },
    ],
    refuses: [
      { ...run, who: "" },
      { ...run, purpose: "two\nlines" },
      { ...run, folder: "" },
      { ...run, commit: "7e2828bb" },
      { ...run, since: 1_798_124_200_000 },
    ],
  },
  suiteSchema: {
    takes: [
      suite,
      { ...suite, startedAt: null, had: null, progressAt: null },
      { ...suite, endedAt: suite.askedAt, ended: "refused" },
      { ...suite, endedAt: suite.askedAt, ended: "gone" },
    ],
    refuses: [
      { ...suite, run: null },
      { ...suite, usualSeconds: 0.5 },
      { ...suite, least: 0 },
    ],
  },
  takenWorkerSchema: {
    takes: [worker, { ...worker, doing: null, doingSince: null }],
    refuses: [{ ...worker, worker: 0 }, { worker: 3 }, { ...worker, doing: "" }],
  },
  recordFormatSchema: {
    takes: [format],
    refuses: [{ format: 1 }, { ...format, oldestAllowed: 0 }],
  },
  recordChangeSchema: {
    takes: [change],
    refuses: [{ number: 212 }, { ...change, number: -1 }, { ...change, at: "today" }],
  },
  changeSchema: {
    takes: [happened, { ...happened, what: "run-started", suite: null, used: 0 }],
    refuses: [change, { ...happened, limit: 0 }, { ...happened, what: "" }],
  },
  viewBesideRecordSchema: {
    takes: [
      { record: change, view: change, inSync: true },
      { record: change, view: null, inSync: false },
    ],
    refuses: [
      { record: change, inSync: true },
      { record: null, view: change, inSync: false },
    ],
  },
  sharedViewSchema: {
    takes: [view, { ...view, runs: [], suites: [], workers: [] }],
    refuses: [{ runs: [run] }, { ...view, note: "the record" }, { ...view, recordChange: "today" }],
  },
};
