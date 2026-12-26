const head = "267916e6".padEnd(40, "0");
const at = "2026-12-24T17:33:00.000Z";
const candidate = {
  branch: "candidate/main/2026-12-24-3-attempt-1",
  head,
  madeAt: at,
  standing: "not-landed",
  holds: [{ slice: "slice-045b", since: 0 }],
};
const slice = {
  slice: "slice-048",
  canBeSeen: true,
  head,
  headAt: at,
  commits: 2,
  carries: [],
  behindMain: 0,
  notJoined: [{ branch: "slice-048.verification", commits: 1 }],
};
const merges = { main: head, rows: [], tried: [] };
/** What each shape of the contract beside this takes and refuses, tried by the contract check. */
export const EXAMPLES = {
  commitsAheadSchema: { takes: [0, 12], refuses: [-1, 1.5] },
  candidateStandingSchema: {
    takes: ["on-main", "tried-again", "main-has-moved", "not-landed"],
    refuses: ["passed", "could-land"],
  },
  heldInCandidateSchema: {
    takes: [{ slice: "slice-045b", since: 2 }],
    refuses: [{ slice: "slice-045b" }],
  },
  candidateSeenSchema: {
    takes: [candidate, { ...candidate, holds: [] }],
    refuses: [{ ...candidate, standing: "passed" }],
  },
  notJoinedSchema: {
    takes: [{ branch: "slice-048.verification", commits: 1 }],
    refuses: [{ branch: "slice-048.verification", commits: 0 }],
  },
  liningUpSchema: {
    takes: [slice, { ...slice, notJoined: [], commits: 6, carries: ["slice-046b"] }],
    refuses: [{ ...slice, head: "a53c28e1 or so" }],
  },
  candidatesAnswerSchema: {
    takes: [
      { candidates: [candidate], liningUp: [slice], merges },
      { candidates: [], liningUp: [], merges },
    ],
    refuses: [{ candidates: [], liningUp: [] }],
  },
  branchBeginningSchema: {
    takes: ["candidate/", "slice-048.", "slice-048-conflicts."],
    refuses: ["candidate", "slice-048-conflicts", "/", ""],
  },
  sliceLiningUpSchema: {
    takes: [
      {
        slice: "slice-048",
        branch: "slice-048-conflicts",
        plan: "docs/dalbo/plans/slice-048-conflicts.md",
      },
      { slice: "slice-003", branch: null, plan: null },
    ],
    refuses: [{ slice: "slice-048", branch: "slice-048-conflicts" }],
  },
  branchSeenSchema: {
    takes: [{ branch: "slice-048-conflicts", head, headAt: at }],
    refuses: [{ branch: "slice-048-conflicts", head }],
  },
};
