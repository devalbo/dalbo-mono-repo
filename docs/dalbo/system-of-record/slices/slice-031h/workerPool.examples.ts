const workspace = { workspace: "dalbo-mono-repo", longFromSeconds: 120, leastForLong: 4 };
const claim = {
  workspace: "dalbo-mono-repo",
  pid: 47306,
  task: "dalbo-mono-repo-023c dalbo:property",
  since: 1798086317565,
};
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  machineSettingsSchema: {
    takes: [{ pool: { coresPercent: 95 } }, { pool: { coresPercent: 95, maxCoresAllowed: 8 } }],
    refuses: [
      {},
      { pool: { coresPercent: 0 } },
      { pool: { coresPercent: 95, maxCoresAllowed: 0 } },
      { pool: { coresPercent: 95, leastForLong: 4 } },
    ],
  },
  poolWorkspaceSchema: { takes: ["dalbo-mono-repo"], refuses: ["", "a b", "a/b"] },
  checkWorkersSchema: {
    takes: [workspace, { ...workspace, maxWorkersAllowed: 8 }],
    refuses: [
      {},
      { longFromSeconds: 120, leastForLong: 4 },
      { ...workspace, maxWorkersAllowed: 0 },
    ],
  },
  poolTaskSchema: { takes: [claim.task], refuses: ["dalbo:property", "a b", ""] },
  poolClaimSchema: { takes: [claim], refuses: [{ ...claim, pid: 0 }, { pid: 1 }] },
  workersSchema: { takes: [1, 11], refuses: [0, 1.5] },
  configLoadedForSchema: {
    takes: ["tests", "listing", "inside", "watching"],
    refuses: ["", "watch"],
  },
};
