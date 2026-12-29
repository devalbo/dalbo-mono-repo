/** What each schema of the contract beside this takes and refuses. */
const NONE = {
  ms: 0,
  waitingForLocks: 0,
  inPrograms: 0,
  inStores: 0,
  ownWork: 0,
  starting: 0,
  ending: 0,
  notSaid: 0,
  testsOwn: 0,
  notTold: 0,
  starts: 0,
  hadCore: 0,
  wantedCore: 0,
};
const SET_UP = { ...NONE, ms: 1500, starting: 900, inStores: 500, ownWork: 100, starts: 2 };
const WHERE = {
  feature: "docs/dalbo/features/start.feature",
  scenario: "START-04 (a folder that's there)",
  ranIn: "scenarios-on-evolu-store",
};
const TIMED = {
  ...WHERE,
  heldOnPurpose: false,
  settingUp: SET_UP,
  tested: SET_UP,
  lookedAt: NONE,
  clearingAway: NONE,
};
const INIT = {
  command: "init",
  times: 2100,
  ms: 1_900_000,
  inSettingUp: { times: 2000, ms: 1_800_000 },
};
const STEP = { step: 'a slice named "…" is added', times: 40, ms: 31_000 };
const RAN_WITH = { loadAsItBegan: 4.2, loadAsItEnded: 11, workers: 9 };
const COMMIT = "cf563f06b3f3b9f1eb57a8a4158e406c79df1981";
export const EXAMPLES = {
  loadSchema: { takes: [0, 11.4], refuses: [-1] },
  workersSchema: { takes: [1, 9], refuses: [0, 1.5] },
  partMsSchema: { takes: [0, 1500], refuses: [-1, 0.5] },
  startsSchema: { takes: [0, 3], refuses: [-1, 1.5] },
  featurePathSchema: { takes: [WHERE.feature], refuses: ["/Users/a/start.feature", "start.ts"] },
  scenarioKnownBySchema: { takes: ["START-01 (no plan)"], refuses: [""] },
  ranInSchema: { takes: [WHERE.ranIn], refuses: [""] },
  atCommitSchema: { takes: [COMMIT], refuses: ["cf563f06", "main"] },
  commandNamedSchema: { takes: ["init", "facts copy"], refuses: [""] },
  stepWordsSchema: { takes: [STEP.step], refuses: [""] },
  timesRunSchema: { takes: [0, 40], refuses: [-1, 0.5] },
  commandTotalSchema: {
    takes: [INIT],
    refuses: [{ command: "init", times: 2100, ms: 1_900_000 }],
  },
  stepTotalSchema: { takes: [STEP], refuses: [{ ...STEP, ms: -1 }] },
  stretchSchema: { takes: [NONE, SET_UP], refuses: [{ ...NONE, notTold: -1 }, {}] },
  scenarioTimedSchema: { takes: [TIMED], refuses: [{ ...TIMED, took: 3 }, WHERE] },
  landingTimesSchema: {
    takes: [
      {
        commit: COMMIT,
        scenarios: [TIMED],
        loading: 4200,
        ranWith: RAN_WITH,
        commands: [INIT],
        steps: [STEP],
      },
    ],
    refuses: [
      { commit: COMMIT, scenarios: [TIMED], loading: 4200, commands: [INIT], steps: [STEP] },
      { commit: COMMIT, scenarios: [TIMED], loading: 4200, ranWith: RAN_WITH },
    ],
  },
  toldOfScenarioSchema: {
    takes: [
      { is: "more-starts", ...WHERE, starts: 4, were: 3 },
      { is: "new", ...WHERE },
      { is: "gone", ...WHERE },
    ],
    refuses: [
      { is: "slower", ...WHERE, ms: 21_000 },
      { is: "more-starts", ...WHERE, starts: 4 },
      { is: "more-core", ...WHERE, hadCore: 2100, was: 1100 },
    ],
  },
  comparedSchema: {
    takes: [{ told: [{ is: "new", ...WHERE }], timesAsLong: 1.3 }],
    refuses: [{ told: [], timesAsLong: 0 }],
  },
};
