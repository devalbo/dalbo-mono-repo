const LEFT = {
  file: "packages/shared-dalbo-folder/src/decide/workersFor.ts",
  line: 42,
  was: "free < least",
  became: "free <= least",
  why: "no-test-failed",
};
const RUN = {
  files: [LEFT.file],
  planted: 12,
  caught: 7,
  ranTooLong: 1,
  couldNotRun: 1,
  ignored: 2,
  leftOut: ["packages/shared-dalbo-folder/src/node/life.ts"],
};

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  whyLeftSchema: { takes: ["no-test-failed", "no-test-ran-it"], refuses: ["survived"] },
  faultLeftSchema: {
    takes: [LEFT],
    refuses: [
      { ...LEFT, line: 0 },
      { ...LEFT, was: 7 },
    ],
  },
  faultsPlantedSchema: {
    takes: [{ ...RUN, left: [LEFT] }],
    refuses: [
      { ...RUN, left: [] },
      { ...RUN, left: [LEFT], files: [] },
      { ...RUN, left: [LEFT], score: 90 },
    ],
  },
  notPlantedSchema: { takes: ["nothing-changed"], refuses: ["too-slow"] },
};
