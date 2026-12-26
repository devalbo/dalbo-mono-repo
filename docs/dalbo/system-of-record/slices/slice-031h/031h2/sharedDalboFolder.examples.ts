const starting = {
  package: "dalbo",
  tests: "unit",
  run: "0b0e4a7e-6a55-4b0c-8a53-52f0c6c1d001",
  workspace: "dalbo-mono-repo",
  workspaceMost: null,
  typed: 0,
  watching: 0,
  usualSeconds: 25,
  most: 13,
  least: 4,
  patienceMs: 30_000,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  checkRunStartingSchema: {
    takes: [{ command: "check", purpose: null, workspace: "dalbo-mono-repo" }],
    refuses: [
      { command: "check", purpose: null },
      { command: "check", workspace: "dalbo-mono-repo" },
      { command: "", purpose: null, workspace: "dalbo-mono-repo" },
    ],
  },
  suiteStartingSchema: {
    takes: [
      starting,
      { ...starting, workspaceMost: 8 },
      { ...starting, run: null, most: 1, least: 1, patienceMs: 0 },
    ],
    refuses: [
      { ...starting, least: 0 },
      { ...starting, typed: 2 },
      { ...starting, most: 0 },
      { ...starting, pid: 412 },
    ],
  },
};
