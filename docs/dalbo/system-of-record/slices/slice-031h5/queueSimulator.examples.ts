/** What each schema of the contract beside this takes and refuses. */
const RULE = { shape: "hold-out", stepMs: 180_000, maxWorkersPerSuite: null, kept: "its-least" };
const POLICY = { name: "today's", rule: RULE };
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
const GUESS = {
  name: "as the record",
  powers: {
    long: 0.5,
    short: 0.5,
    typed: 0.5,
    "whole-scenarios": 0.2,
  },
};
const HUNCH = {
  says: "a most of 9 has everybody wait less",
  better: "at most 9",
  than: "today's",
  compares: { by: "waited", of: "long", at: "average", atLeastMs: 30_000 },
};
const INPUT = {
  workersInAll: 13,
  askers: { by: "crew", crew: CREW },
  varies: [VARIES, { ...VARIES, underMs: null }],
  policies: [POLICY, { name: "at most 9", rule: { ...RULE, maxWorkersPerSuite: 9 } }],
  hunches: [HUNCH],
  timeGuesses: [GUESS],
  seed: 7,
  repeats: 40,
  movedByMs: 45_000,
};
const SPREAD = { average: 340_000, middle: 200_000, worstTenth: 900_000, worst: 1_100_000 };
const MEASURED = {
  policy: "today's",
  timeGuess: "as the record",
  repeat: 0,
  whileLanding: { is: "asks" },
  idleWorkerMs: 5_400_000,
  work: { quickRunsAnHour: 65, handoffs: 49, sentBack: 26, landed: 14, waitingToLand: 9 },
  of: [{ of: "landing", many: 29, waited: SPREAD, done: SPREAD, neverStarted: 0 }],
};
const BESIDE = {
  timeGuess: "as the record",
  of: "whole-scenarios",
  waitedMs: 438_000,
  saidMs: 443_000,
};
const ASSESSED = {
  hunch: HUNCH,
  verdict: "confirmed",
  byGuess: [
    {
      timeGuess: "as the record",
      whileLanding: { is: "asks" },
      fewerIn: 3,
      betterIn: 38,
      worseIn: 0,
      betterBy: 60_000,
      moreNeverStarted: 0,
    },
  ],
  others: [{ of: "short", waitsMoreByMs: -12_000 }],
};

export const EXAMPLES = {
  timeGuessSchema: { takes: [GUESS], refuses: [{ ...GUESS, powers: { long: 0.5 } }] },
  measuredOfSchema: { takes: ["landing"], refuses: ["big"] },
  atSchema: { takes: ["worst-tenth"], refuses: ["best"] },
  comparesSchema: {
    takes: [
      HUNCH.compares,
      { by: "idle-workers", atLeastMs: 60_000 },
      { by: "slices-landed", atLeastSlices: 1 },
    ],
    refuses: [{ by: "waited", of: "long" }],
  },
  hunchSchema: { takes: [HUNCH], refuses: [{ ...HUNCH, says: "" }] },
  seedSchema: { takes: [0, 7], refuses: [-1] },
  policySchema: { takes: [POLICY], refuses: [{ ...POLICY, name: "" }] },
  simulationInputSchema: {
    takes: [INPUT],
    refuses: [
      { ...INPUT, repeats: 0 },
      { ...INPUT, policies: [] },
      { ...INPUT, policies: [POLICY] },
    ],
  },
  spreadSchema: { takes: [SPREAD], refuses: [{ average: 1 }] },
  measuredSchema: { takes: [MEASURED], refuses: [{ ...MEASURED, idleWorkerMs: -1 }] },
  besideRecordSchema: { takes: [BESIDE], refuses: [{ ...BESIDE, saidMs: -1 }] },
  verdictSchema: { takes: ["refuted", "depends"], refuses: ["likely"] },
  assessmentSchema: { takes: [ASSESSED], refuses: [{ ...ASSESSED, byGuess: [] }] },
  simulationReportSchema: {
    takes: [{ input: INPUT, measured: [MEASURED], besideRecord: null, assessment: [ASSESSED] }],
    refuses: [{ input: INPUT, measured: [MEASURED] }],
  },
};
