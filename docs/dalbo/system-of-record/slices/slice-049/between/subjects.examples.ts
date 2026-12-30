const USE = {
  file: "packages/dalbo/src/adapters/ports.ts",
  line: 5,
  uses: "packages/dalbo/src/commits/checkpoint.contract.ts",
  from: "ground",
  to: "stores",
};
const HOLD = { path: "packages/dalbo/src/sliks", subject: "messages" };

/** What each schema of the contract beside this takes and refuses. */
export const EXAMPLES = {
  subjectSchema: { takes: ["messages", "ground"], refuses: ["checks", ""] },
  holdsSchema: {
    takes: [[HOLD, { path: "packages/dalbo/src/poll", subject: "messages" }]],
    refuses: [
      [],
      [HOLD, { ...HOLD, subject: "slices" }],
      [{ path: HOLD.path }],
      [{ ...HOLD, subject: "program" }],
    ],
  },
  usedAcrossSchema: {
    takes: [USE],
    refuses: [
      { ...USE, to: "words" },
      { ...USE, to: "ground" },
      { ...USE, from: "program" },
      { ...USE, line: 0 },
    ],
  },
  rowSchema: {
    takes: [
      { subject: "ground", uses: "stores", most: 42 },
      { subject: "words", uses: "ground", most: 13 },
    ],
    refuses: [
      { subject: "ground", uses: "stores", most: 0 },
      { subject: "messages", uses: "ground", most: 1 },
      { subject: "program", uses: "stores", most: 26 },
    ],
  },
};
