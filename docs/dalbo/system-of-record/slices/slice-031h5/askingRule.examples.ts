/** What each schema of the contract beside this takes and refuses. */
const RULE = { shape: "hold-out", stepMs: 180_000, maxWorkersPerSuite: null, kept: "its-least" };

export const EXAMPLES = {
  msSchema: { takes: [0, 1200], refuses: [-1, 0.5] },
  askingShapeSchema: { takes: ["half-after"], refuses: ["quarter"] },
  keptForItSchema: { takes: ["what-it-asks"], refuses: ["nothing"] },
  askingRuleSchema: {
    takes: [RULE, { ...RULE, maxWorkersPerSuite: 9 }],
    refuses: [
      { ...RULE, stepMs: 0 },
      { ...RULE, maxWorkersPerSuite: 0 },
    ],
  },
  asksNowSchema: {
    takes: [{ most: 9, need: 7, kept: 7 }],
    refuses: [{ most: 9, need: 0, kept: 7 }],
  },
};
