/** What each schema of the contract beside this takes and refuses. */
const SUITE = {
  id: 1,
  kind: "whole-scenarios",
  package: "dalbo",
  tests: "scenarios-whole",
  workspace: "dalbo-mono-repo",
  workspaceMost: null,
  typed: 0,
  most: 13,
  least: 4,
  patienceMs: 108_000,
  startsUp: { by: "time", atMs: 0 },
  took: { ms: 840_000, workers: 13 },
  asItBegins: null,
  gaveUpAfterMs: null,
  waitedMs: null,
};
const QUEUE = {
  name: "two-long-ones-at-once",
  from: "made-up",
  began: null,
  suites: [SUITE, { ...SUITE, id: 2, startsUp: { by: "after", suite: 1, gapMs: 1200 } }],
};
const RUN = { suites: [SUITE] };
const RECORDED = { is: "recorded", many: 1944, since: "2026-12-23T00:00:00.000Z" };
const GUESSED = { is: "guess", tillKept: "how difficult a slice is" };
const RUNS = { runs: [{ suites: [SUITE] }], from: RECORDED };
const FAILS = { how: { by: "counts", happened: 4, outOf: 30 }, from: RECORDED };
const BUILDER = {
  work: "codes",
  type: "builder",
  clankers: 2,
  quickRuns: RUNS,
  handoffRuns: RUNS,
  restsMs: { how: { by: "recorded", values: [1000, 57_000] }, from: RECORDED },
  codingTimes: { how: { by: "fixed", value: 1 }, from: GUESSED },
  quickRunsToHandoff: { how: { by: "recorded", values: [4, 21, 60] }, from: RECORDED },
  quickRunsInRework: { how: { by: "fixed", value: 10 }, from: GUESSED },
};
const LANDER = {
  work: "lands",
  type: "lander",
  clankers: 1,
  landingRuns: RUNS,
  restsMs: { how: { by: "fixed", value: 600_000 }, from: GUESSED },
  fails: FAILS,
  stopped: { how: { by: "counts", happened: 5, outOf: 30 }, from: RECORDED },
};
const HARD = {
  name: "hard",
  slices: 1,
  sentBack: { how: { by: "counts", happened: 9, outOf: 20 }, from: GUESSED },
  from: GUESSED,
};
const CREW = {
  forMs: 43_200_000,
  whileLanding: [{ is: "asks" }, { is: "holds-back", forMs: 180_000 }],
  difficulties: [HARD],
  types: [BUILDER, { ...BUILDER, type: "maintenance", clankers: 1 }, LANDER],
};
const VARIES = {
  underMs: 60_000,
  times: { how: { by: "spread", twoInThree: 1.4 }, from: RECORDED },
};

export const EXAMPLES = {
  asItBeginsSchema: {
    takes: [
      { is: "has", workers: 13, ranMs: 60_000 },
      { is: "waits", waitedMs: 0 },
    ],
    refuses: [{ is: "has", workers: 0, ranMs: 1 }, { is: "waits" }],
  },
  simulatedSuiteIdSchema: { takes: [1], refuses: [0] },
  suiteKindSchema: { takes: ["short"], refuses: ["big"] },
  startsUpSchema: {
    takes: [SUITE.startsUp, { by: "after", suite: 1, gapMs: 0 }],
    refuses: [{ by: "after", atMs: 0 }],
  },
  tookSchema: { takes: [SUITE.took], refuses: [{ ms: 5, workers: 0 }] },
  simulatedSuiteSchema: {
    takes: [SUITE, { ...SUITE, took: null }, { ...SUITE, gaveUpAfterMs: 60_000 }],
    refuses: [{ ...SUITE, who: "cl-ops1" }],
  },
  simulatedQueueSchema: {
    takes: [QUEUE],
    refuses: [
      { ...QUEUE, suites: [] },
      { ...QUEUE, name: "Two At Once" },
    ],
  },
  simulatedRunSchema: { takes: [RUN], refuses: [{ suites: [] }] },
  askersSchema: {
    takes: [
      { by: "crew", crew: CREW },
      { by: "queue", queue: QUEUE },
    ],
    refuses: [{ by: "crew", queue: QUEUE }],
  },
  drawnRunsSchema: { takes: [RUNS], refuses: [{ ...RUNS, runs: [] }] },
  whileLandingSchema: {
    takes: [{ is: "asks" }, { is: "holds-back", forMs: null }],
    refuses: ["asks", { is: "holds-back", forMs: 0 }],
  },
  varianceSchema: { takes: [VARIES], refuses: [{ ...VARIES, times: 1.4 }] },
  difficultySchema: { takes: [HARD], refuses: [{ ...HARD, sentBack: 0.45 }] },
  clankerTypeSchema: {
    takes: [
      BUILDER,
      LANDER,
      { work: "other", type: "reviewer", clankers: 1, runs: RUNS, restsMs: BUILDER.restsMs },
    ],
    refuses: [
      { ...BUILDER, codingTimes: 1 },
      { ...BUILDER, work: "lands" },
      { ...LANDER, type: "" },
    ],
  },
  crewSchema: {
    takes: [CREW],
    refuses: [
      { ...CREW, types: [BUILDER, BUILDER] },
      { ...CREW, types: [{ ...BUILDER, clankers: 0 }] },
      { ...CREW, whileLanding: [] },
    ],
  },
};
