const TEST = {
  project: "scenarios-on-evolu-store",
  file: "../../docs/dalbo/features/init.feature",
  test: "Feature: init > Scenario: a store version 1 made, set up",
  tags: ["store-setup:with-evolu"],
};

/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  projectNameSchema: { takes: ["unit", "stress-on-all-together"], refuses: ["", "0", "12", 1] },
  testInRunSchema: {
    takes: [TEST, { ...TEST, tags: [] }],
    refuses: [
      { ...TEST, project: "" },
      { ...TEST, test: "" },
      { ...TEST, note: "its own reason" },
    ],
  },
  endedSchema: {
    takes: [
      { is: "passed", test: TEST },
      { is: "failed", test: TEST },
      { is: "skipped-itself", test: TEST },
      { is: "skipped-by-tag", test: TEST, tag: "blocked-by:slice-002e" },
    ],
    refuses: [
      { is: "skipped", test: TEST },
      { is: "skipped-by-tag", test: TEST },
      { is: "skipped-itself", test: TEST, tag: "blocked-by:slice-002e" },
    ],
  },
  forWhatIsWrittenSchema: {
    takes: [
      { written: "blocked-by:slice-002e", tests: 30 },
      { written: "tries", tests: 1 },
    ],
    refuses: [{ written: "tries", tests: 0 }, { tests: 1 }],
  },
};
